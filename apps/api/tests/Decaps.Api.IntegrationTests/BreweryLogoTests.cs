using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Breweries;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Photos;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class BreweryLogoTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly byte[] Picture = SamplePhotos.LossyWebp(400, 400);

    private readonly Guid _brewery = Guid.CreateVersion7();

    private HttpClient _admin = new();

    private HttpClient _member = new();

    public async ValueTask InitializeAsync()
    {
        _admin = await api.CreateAdminClientAsync();
        _member = await api.CreateMemberClientAsync();
        await SaveBreweryAsync($"Brasserie {_brewery}");
        var beer = await api.AddBeerAsync();
        await PutAsync($"/admin/beers/{beer.Value}/info", new { brewery = _brewery });
    }

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        _member.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_no_logo_before_there_is_one()
    {
        (await ReadPageAsync()).Logo.Should().BeNull();
        (await FindOnWallAsync()).Logo.Should().BeNull();
        (await FindEntryAsync()).Logo.Should().BeNull();
    }

    [Fact]
    public async Task Shows_the_logo_to_the_members()
    {
        var name = await GiveLogoAsync();

        var address = (await ReadPageAsync()).Logo;
        address.Should().Be($"/api/breweries/{_brewery}/logos/{name.Value}");
        (await FindOnWallAsync()).Logo.Should().Be(address);
        (await FindEntryAsync()).Logo.Should().Be(address);

        using var answer = await GetAsync(address);
        answer.StatusCode.Should().Be(HttpStatusCode.OK);
        answer.Content.Headers.ContentType!.MediaType.Should().Be("image/webp");
        answer.Headers.CacheControl!.ToString().Should().Contain("private").And.Contain("max-age=86400");
        (await answer.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken)).Should().Equal(Picture);
    }

    [Fact]
    public async Task Keeps_the_logo_when_the_brewery_is_corrected()
    {
        await GiveLogoAsync();
        var before = (await ReadPageAsync()).Logo;

        await SaveBreweryAsync($"Brasserie {_brewery} et Fils");

        (await ReadPageAsync()).Logo.Should().Be(before);
    }

    [Fact]
    public async Task Erases_the_logo_that_an_admin_removes()
    {
        var name = await GiveLogoAsync();
        var address = (await ReadPageAsync()).Logo!;

        (await RemoveAsync(_brewery)).Should().Be(HttpStatusCode.NoContent);

        (await ReadPageAsync()).Logo.Should().BeNull();
        api.Photos.Photos.Should().NotContainKey(name.OfLogo());
        using var answer = await GetAsync(address);
        answer.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await RemoveAsync(_brewery)).Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task Still_shows_a_logo_that_it_could_not_erase()
    {
        var name = await GiveLogoAsync();
        api.Photos.Unreachable = name.OfLogo();

        (await RemoveAsync(_brewery)).Should().Be(HttpStatusCode.InternalServerError);
        api.Photos.Unreachable = null;

        (await FindEntryAsync()).Logo.Should().NotBeNull();
        (await RemoveAsync(_brewery)).Should().Be(HttpStatusCode.NoContent);
        (await FindEntryAsync()).Logo.Should().BeNull();
    }

    [Fact]
    public async Task Does_not_remove_the_logo_of_an_unknown_brewery() =>
        (await RemoveAsync(Guid.CreateVersion7())).Should().Be(HttpStatusCode.NotFound);

    [Fact]
    public async Task Only_shows_the_logo_that_the_brewery_has_now()
    {
        var former = await GiveLogoAsync();
        await GiveLogoAsync();

        using var answer = await GetAsync($"/api/breweries/{_brewery}/logos/{former.Value}");

        answer.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private async Task<PhotoName> GiveLogoAsync()
    {
        var name = PhotoName.Generate();
        Photo.TryCreate(Picture, out var picture);
        await api.Photos.SaveAsync(name.OfLogo(), picture!, TestContext.Current.CancellationToken);
        await api.InDatabaseAsync(context => context.Breweries
            .Where(brewery => brewery.Id == new BreweryId(_brewery))
            .ExecuteUpdateAsync(
                update => update.SetProperty(brewery => brewery.Logo, (PhotoName?)name),
                TestContext.Current.CancellationToken));
        return name;
    }

    private Task<BreweryPageResponse> ReadPageAsync() =>
        _member.ReadAsync<BreweryPageResponse>($"/breweries/{_brewery}");

    private async Task<MappedBreweryResponse> FindOnWallAsync() =>
        (await _member.ReadAsync<MappedBreweryResponse[]>("/breweries")).Single(brewery => brewery.Id == _brewery);

    private async Task<BreweryEntryResponse> FindEntryAsync() =>
        (await _admin.ReadAsync<BreweryEntryResponse[]>("/admin/breweries")).Single(brewery => brewery.Id == _brewery);

    private Task<HttpResponseMessage> GetAsync(string address) =>
        _member.GetAsync(new Uri(address, UriKind.Relative), TestContext.Current.CancellationToken);

    private Task SaveBreweryAsync(string name) => PutAsync($"/admin/breweries/{_brewery}", new { name, country = "be" });

    private async Task PutAsync(string address, object body)
    {
        using var answer = await _admin.PutAsJsonAsync(
            new Uri(address, UriKind.Relative),
            body,
            TestContext.Current.CancellationToken);
        answer.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task<HttpStatusCode> RemoveAsync(Guid brewery)
    {
        using var answer = await _admin.DeleteAsync(
            new Uri($"/admin/breweries/{brewery}/logo", UriKind.Relative),
            TestContext.Current.CancellationToken);
        return answer.StatusCode;
    }
}
