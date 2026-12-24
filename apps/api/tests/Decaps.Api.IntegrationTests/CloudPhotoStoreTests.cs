using System.Net;
using AwesomeAssertions;
using Decaps.Application.Photos;
using Decaps.Domain.Photos;
using Decaps.Infrastructure;
using Decaps.Infrastructure.Photos;
using Decaps.Tests;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Containers;
using Google.Apis.Auth.OAuth2;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Decaps.Api.IntegrationTests;

public sealed class CloudPhotoStoreTests : IAsyncDisposable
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

    public ValueTask DisposeAsync() => _storage.DisposeAsync();

    [Fact]
    public async Task Gives_back_the_photo_it_kept_until_it_is_erased()
    {
        await using var services = BuildServices(await StartEmulatorAsync());
        var store = services.GetRequiredService<IPhotoStore>();
        var name = PhotoName.Generate();
        Photo.TryCreate(SamplePhotos.Jpeg(1200, 1600), out var photo);

        (await store.ReadAsync(name, TestContext.Current.CancellationToken)).Should().BeNull();
        await store.SaveAsync(name, photo!, TestContext.Current.CancellationToken);
        var kept = await store.ReadAsync(name, TestContext.Current.CancellationToken);
        await store.EraseAsync(name, TestContext.Current.CancellationToken);
        await store.EraseAsync(name, TestContext.Current.CancellationToken);

        kept!.Type.Should().Be(PhotoType.Jpeg);
        kept.Content.ToArray().Should().Equal(photo!.Content.ToArray());
        (await store.ReadAsync(name, TestContext.Current.CancellationToken)).Should().BeNull();
    }

    [Fact]
    public async Task Fails_loudly_when_the_bucket_does_not_exist()
    {
        await using var services = BuildServices(await StartEmulatorAsync(), bucket: "missing");
        Photo.TryCreate(SamplePhotos.Jpeg(1200, 1600), out var photo);

        var save = () => services.GetRequiredService<IPhotoStore>()
            .SaveAsync(PhotoName.Generate(), photo!, TestContext.Current.CancellationToken);

        await save.Should().ThrowAsync<HttpRequestException>();
    }

    [Fact]
    public async Task Shows_its_credential_to_the_real_storage()
    {
        using var storage = new RecordingStorage();
        await using var services = BuildServices(emulatorUrl: null, storage: storage);

        await services.GetRequiredService<IPhotoStore>().EraseAsync(new PhotoName("photo"), TestContext.Current.CancellationToken);

        var request = storage.Requests.Should().ContainSingle().Subject;
        request.RequestUri.Should().Be(new Uri($"https://storage.googleapis.com/storage/v1/b/{Bucket}/o/photo"));
        request.Headers.Authorization!.ToString().Should().Be("Bearer token");
    }

    [Fact]
    public async Task Refuses_to_start_without_a_bucket()
    {
        await using var services = BuildServices(emulatorUrl: null, bucket: string.Empty);

        var start = () => services.GetRequiredService<IStartupValidator>().Validate();

        start.Should().Throw<OptionsValidationException>().WithMessage("*Photos:Bucket*");
    }

    private async Task<Uri> StartEmulatorAsync()
    {
        await _storage.StartAsync(TestContext.Current.CancellationToken);
        return new UriBuilder(Uri.UriSchemeHttp, _storage.Hostname, _storage.GetMappedPublicPort(Port)).Uri;
    }

    private static ServiceProvider BuildServices(Uri? emulatorUrl, string bucket = Bucket, HttpMessageHandler? storage = null)
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>(StringComparer.Ordinal)
        {
            ["Photos:Bucket"] = bucket,
            ["Photos:EmulatorUrl"] = emulatorUrl?.ToString(),
        });
        var services = new ServiceCollection()
            .AddSingleton<IConfiguration>(configuration.Build())
            .AddPhotos()
            .RequirePhotosOnStart()
            .AddSingleton(new Lazy<ITokenAccess>(() => GoogleCredential.FromAccessToken("token")));
        if (storage is not null)
        {
            services.ConfigureHttpClientDefaults(http => http.ConfigurePrimaryHttpMessageHandler(() => storage));
        }

        return services.BuildServiceProvider();
    }

    private sealed class RecordingStorage : HttpMessageHandler
    {
        public List<HttpRequestMessage> Requests { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Requests.Add(request);
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.NoContent));
        }
    }
}
