using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Application.CutOuts;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Decaps.Infrastructure;
using Decaps.Tests;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Containers;
using Google.Apis.Auth.OAuth2;
using Google.Cloud.Storage.V1;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class CloudCutOutLinksTests : IAsyncDisposable
{
    private const string Bucket = "decaps-member-photos";
    private const int Port = 4443;

    private readonly IContainer _storage = new ContainerBuilder("fsouza/fake-gcs-server:1.55.0")
        .WithCommand("-scheme", "http", "-backend", "memory")
        .WithTmpfsMount($"/data/{Bucket}")
        .WithPortBinding(Port, assignRandomHostPort: true)
        .WithWaitStrategy(Wait.ForUnixContainer().UntilHttpRequestIsSucceeded(request =>
            request.ForPort(Port).ForPath($"/storage/v1/b/{Bucket}")))
        .Build();

    private static readonly PhotoToCutOut Lune = new(
        Guid.CreateVersion7(),
        new PhotographedEntry.OfBeer(new BeerId(Guid.CreateVersion7())),
        "Postiche Lune",
        BeerFormat.SlimCan33,
        PhotoName.Generate(),
        SampleCodes.Next(),
        DateTimeOffset.UtcNow);

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public ValueTask DisposeAsync() => _storage.DisposeAsync();

    [Fact]
    public async Task Writes_the_batch_that_the_cutout_tool_reads()
    {
        await _storage.StartAsync(Cancelled);
        var emulator = new UriBuilder(Uri.UriSchemeHttp, _storage.Hostname, _storage.GetMappedPublicPort(Port)).Uri;
        await using var services = BuildServices(emulator);
        using var http = new HttpClient();

        var link = await services.GetRequiredService<ICutOutLinks>().OpenAsync([Lune, Lune with { AdditionId = Guid.CreateVersion7() }], Cancelled);
        var batch = await http.GetFromJsonAsync<JsonElement>(link, Cancelled);

        var beer = batch.GetProperty("beers").EnumerateArray().Should().ContainSingle().Subject;
        beer.GetProperty("id").GetGuid().Should().Be(Lune.Entry.Value);
        beer.GetProperty("name").GetString().Should().Be("Postiche Lune");
        beer.GetProperty("photographedFormats").GetArrayLength().Should().Be(0);
        var additions = batch.GetProperty("additions").EnumerateArray().ToList();
        additions.Should().HaveCount(2);
        additions[0].GetProperty("id").GetGuid().Should().Be(Lune.AdditionId);
        additions[0].GetProperty("beer").GetGuid().Should().Be(Lune.Entry.Value);
        additions[0].GetProperty("format").GetString().Should().Be("slimCan33");
        additions[0].GetProperty("photo").GetString().Should().Be($"{Lune.AdditionId}.jpg");
        additions[0].GetProperty("address").GetString().Should().EndWith($"/{Bucket}/o/{Lune.Photo.Value}?alt=media");
        additions[0].GetProperty("small").GetString().Should().EndWith($"/cut-out-{Lune.AdditionId:N}-320?X-Goog-Algorithm=none");
        additions[0].GetProperty("large").GetString().Should().EndWith($"/cut-out-{Lune.AdditionId:N}-960?X-Goog-Algorithm=none");
    }

    [Fact]
    public async Task Signs_links_of_an_hour_that_open_one_file_each()
    {
        using var storage = new RecordingStorage();
        await using var services = BuildServices(emulatorUrl: null, storage);

        var link = await services.GetRequiredService<ICutOutLinks>().OpenAsync([Lune], Cancelled);

        var (address, credential, batch) = storage.Kept.Should().ContainSingle().Subject;
        credential!.ToString().Should().Be("Bearer token");
        address.AbsolutePath.Should().Be($"/upload/storage/v1/b/{Bucket}/o");
        link.GetLeftPart(UriPartial.Path).Should().Be(
            $"https://storage.googleapis.com/{Bucket}/{address.Query.Split("name=")[^1]}");
        link.Query.Should().Contain("X-Goog-Algorithm=GOOG4-RSA-SHA256")
            .And.Contain("X-Goog-Expires=3600")
            .And.Contain("X-Goog-SignedHeaders=host&");
        var addition = batch.GetProperty("additions")[0];
        addition.GetProperty("address").GetString().Should().Contain("X-Goog-SignedHeaders=host&");
        foreach (var size in new[] { "small", "large" })
        {
            addition.GetProperty(size).GetString().Should()
                .Contain("X-Goog-SignedHeaders=content-type%3Bhost%3Bx-goog-content-length-range&");
        }
    }

    private static ServiceProvider BuildServices(Uri? emulatorUrl, HttpMessageHandler? storage = null)
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>(StringComparer.Ordinal)
        {
            ["Photos:Bucket"] = Bucket,
            ["Photos:EmulatorUrl"] = emulatorUrl?.ToString(),
        });
        var services = new ServiceCollection()
            .AddSingleton<IConfiguration>(configuration.Build())
            .AddPhotos()
            .AddSingleton(new Lazy<ITokenAccess>(() => GoogleCredential.FromAccessToken("token")))
            .AddSingleton(new Lazy<UrlSigner>(() => UrlSigner.FromCredential(
                new ServiceAccountCredential(
                    new ServiceAccountCredential.Initializer("decaps-api@decaps-test.iam.gserviceaccount.com")
                    {
                        Key = RSA.Create(2048),
                    }))));
        if (storage is not null)
        {
            services.ConfigureHttpClientDefaults(http => http.ConfigurePrimaryHttpMessageHandler(() => storage));
        }

        return services.BuildServiceProvider();
    }

    private sealed class RecordingStorage : HttpMessageHandler
    {
        public List<(Uri Address, AuthenticationHeaderValue? Credential, JsonElement Batch)> Kept { get; } = [];

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            var batch = await request.Content!.ReadFromJsonAsync<JsonElement>(cancellationToken);
            Kept.Add((request.RequestUri!, request.Headers.Authorization, batch));
            return new HttpResponseMessage(HttpStatusCode.OK);
        }
    }
}
