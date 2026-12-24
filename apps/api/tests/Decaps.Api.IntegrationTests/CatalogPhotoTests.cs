using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Domain.Beers;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

public sealed class CatalogPhotoTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Shows_the_photo_of_a_beer_to_anyone_in_two_sizes()
    {
        var beer = await AddBeerWithCodeAsync();
        await api.PhotographAsync(beer.Id);
        using var visitor = api.CreateClient();

        var scanned = await ReadAsync<ScannedBeerResponse>(visitor, $"/codes/{beer.Code}");
        using var small = await GetAsync(visitor, scanned.CatalogPhoto!.Small);
        using var large = await GetAsync(visitor, scanned.CatalogPhoto.Large);

        (await ContentAsync(small)).Should().Equal(SamplePhotos.ExtendedWebp(120, 320));
        (await ContentAsync(large)).Should().Equal(SamplePhotos.ExtendedWebp(360, 960));
        small.Content.Headers.ContentType!.MediaType.Should().Be("image/webp");
        small.Headers.CacheControl!.ToString().Should().Be("public, max-age=31536000, immutable");
    }

    [Fact]
    public async Task Never_shows_the_photo_of_a_member_to_a_visitor()
    {
        var taken = api.Photos.Add(SamplePhotos.Jpeg(1200, 1600));
        using var visitor = api.CreateClient();

        using var answer = await GetAsync(visitor, $"/photos/{taken.Value}/large");
        using var unknownSize = await GetAsync(visitor, $"/photos/{taken.Value}/original");
        using var disguised = await GetAsync(visitor, "/photos/catalog-0123456789abcdef-960/large");

        answer.StatusCode.Should().Be(HttpStatusCode.NotFound);
        unknownSize.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (answer.Headers.CacheControl?.Public ?? false).Should().BeFalse();
        disguised.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Replaces_the_photo_of_the_member_in_the_collection()
    {
        var beer = await api.AddBeerAsync();
        using var member = await api.CreateMemberClientAsync(collected: beer, photographed: beer);
        var before = await ReadOnlyBeerAsync(member);

        await api.PhotographAsync(beer);
        var after = await ReadOnlyBeerAsync(member);

        before.Photo.Should().NotBeNull();
        before.CatalogPhoto.Should().BeNull();
        after.Photo.Should().BeNull();
        after.CatalogPhoto.Should().NotBeNull();
    }

    private async Task<(BeerId Id, Gtin Code)> AddBeerWithCodeAsync()
    {
        var beer = await api.AddBeerAsync();
        var code = SampleCodes.Next();
        await api.InDatabaseAsync(context =>
        {
            context.BeerCodes.Add(BeerCode.Of(code, beer, BeerFormat.Can50, 50));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return (beer, code);
    }

    private static async Task<OwnedBeerResponse> ReadOnlyBeerAsync(HttpClient member) =>
        (await ReadAsync<CollectionResponse>(member, "/me/collection")).Beers.Single();

    private static async Task<TAnswer> ReadAsync<TAnswer>(HttpClient client, string path) =>
        await client.GetFromJsonAsync<TAnswer>(
            new Uri(path, UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken) ?? throw new JsonException(path);

    private static Task<HttpResponseMessage> GetAsync(HttpClient client, string path) =>
        client.GetAsync(new Uri(path, UriKind.Relative), TestContext.Current.CancellationToken);

    private static Task<byte[]> ContentAsync(HttpResponseMessage answer) =>
        answer.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken);
}
