using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Api.Friends;
using Decaps.Api.Photos;
using Decaps.Domain.Beers;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class PhotosByFormatTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly byte[] CanPhoto = SamplePhotos.Jpeg(1200, 1600);
    private static readonly byte[] BottlePhoto = SamplePhotos.LossyWebp(900, 1600);

    private readonly string _name = $"Adrien{Guid.CreateVersion7().ToString("N")[^8..]}";
    private HttpClient _adrien = new();
    private HttpClient _admin = new();

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: _name);
        _admin = await api.CreateAdminClientAsync();
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Keeps_the_photo_that_a_member_took_of_each_format()
    {
        var (beer, _) = await AddCanAsync();

        await AddAsync(SampleForms.Addition(
            Guid.CreateVersion7(),
            SampleCodes.Next().Value,
            beerId: beer.Value,
            format: "bottle33",
            photo: BottlePhoto));

        var photos = (await ReadBeerAsync(beer)).OwnPhotos;
        photos.Select(photo => photo.Format).Should().Equal(BeerFormat.Can50, BeerFormat.Bottle33);
        (await ReadAsync(photos[0].Address)).Should().Equal(CanPhoto);
        (await ReadAsync(photos[1].Address)).Should().Equal(BottlePhoto);
    }

    [Fact]
    public async Task Asks_for_the_photo_of_the_format_that_has_none()
    {
        var (beer, _) = await AddCanAsync();
        await ScanAsync(await api.AddCodeAsync(beer), "bottle33");

        var owned = await ReadBeerAsync(beer);
        owned.OwnPhotos.Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Can50);
        owned.MissingPhotos.Should().Equal(BeerFormat.Bottle33);

        (await SendAsync(beer, "bottle33")).Should().Be(HttpStatusCode.NoContent);

        owned = await ReadBeerAsync(beer);
        owned.MissingPhotos.Should().BeEmpty();
        (await ReadAsync(owned.OwnPhotos[0].Address)).Should().Equal(CanPhoto);
        (await ReadAsync(owned.OwnPhotos[1].Address)).Should().Equal(BottlePhoto);
    }

    [Theory]
    [InlineData("can33")]
    [InlineData("barrel")]
    public async Task Takes_no_photo_of_a_format_that_the_member_does_not_have(string format)
    {
        var (beer, _) = await AddCanAsync();

        (await SendAsync(beer, format)).Should().Be(HttpStatusCode.NotFound);
        using var answer = await _adrien.GetAsync(AddressOf(beer, format), Cancelled);
        answer.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Shows_the_photo_of_the_catalog_on_its_format_only()
    {
        var (beer, _) = await AddCanAsync();
        await ScanAsync(await api.AddCodeAsync(beer), "bottle33");

        var can = AddressesOf(await api.PhotographAsync(beer));

        var owned = await ReadBeerAsync(beer);
        owned.CatalogPhoto.Should().Be(can);
        owned.CatalogPhotos.Should().Equal(new FormatPhotoResponse(BeerFormat.Can50, can.Small, can.Large));
        owned.OwnPhotos.Should().BeEmpty();
        owned.MissingPhotos.Should().Equal(BeerFormat.Bottle33);
    }

    [Fact]
    public async Task Shows_a_beer_of_the_feed_with_the_photo_of_its_format()
    {
        var beer = await api.AddBeerAsync();
        await ScanAsync(await api.AddCodeAsync(beer), "can50");
        await api.PhotographAsync(beer, BeerFormat.Bottle33);
        using var lucas = await api.CreateMemberClientAsync();
        using var followed = await lucas.PutAsync(new Uri($"/me/following/{_name}", UriKind.Relative), content: null, Cancelled);
        followed.EnsureSuccessStatusCode();

        (await lucas.ReadAsync<FriendBeerResponse[]>("/me/feed")).Single().CatalogPhoto.Should().BeNull();

        var can = AddressesOf(await api.PhotographAsync(beer));

        (await lucas.ReadAsync<FriendBeerResponse[]>("/me/feed")).Single().CatalogPhoto.Should().Be(can);
    }

    [Fact]
    public async Task Replaces_the_photo_of_one_format_and_leaves_the_others()
    {
        var beer = await api.AddBeerAsync();
        var former = await api.PhotographAsync(beer);
        var bottle = await api.PhotographAsync(beer, BeerFormat.Bottle33);

        var newer = await api.PhotographAsync(beer);

        var stored = await FindBeerAsync(beer);
        stored.PhotoOf(BeerFormat.Can50).Should().Be(newer).And.NotBe(former);
        stored.PhotoOf(BeerFormat.Bottle33).Should().Be(bottle);
    }

    [Fact]
    public async Task Refuses_the_catalog_photo_of_a_format_that_does_not_exist()
    {
        var beer = await api.AddBeerAsync();
        using var form = SampleForms.ContentOf(
            SampleForms.CatalogPhoto(SamplePhotos.Jpeg(120, 320), SamplePhotos.Jpeg(360, 960)));

        using var answer = await _admin.PutAsync(
            new Uri($"/admin/beers/{beer.Value}/formats/barrel/photo", UriKind.Relative),
            form,
            Cancelled);

        answer.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Moves_the_photos_with_the_format_that_is_corrected()
    {
        var (beer, code) = await AddCanAsync();

        await CorrectFormatAsync(beer, code, "can44", 44);
        (await ReadBeerAsync(beer)).OwnPhotos.Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Can44);

        var photo = await api.PhotographAsync(beer, BeerFormat.Can44);
        await CorrectFormatAsync(beer, code, "bottle33", 33);

        (await FindBeerAsync(beer)).Photos.Should().Equal(new BeerPhoto(BeerFormat.Bottle33, photo));
    }

    [Fact]
    public async Task Keeps_both_photos_when_the_corrected_format_has_its_own()
    {
        var (beer, code) = await AddCanAsync();
        var can = await api.PhotographAsync(beer);
        var bottle = await api.PhotographAsync(beer, BeerFormat.Bottle33);

        await CorrectFormatAsync(beer, code, "bottle33", 33);

        (await FindBeerAsync(beer)).Photos.Should().BeEquivalentTo(
            [new BeerPhoto(BeerFormat.Can50, can), new BeerPhoto(BeerFormat.Bottle33, bottle)]);
    }

    [Fact]
    public async Task Leaves_the_photo_of_the_catalog_when_a_member_corrects_a_format()
    {
        var (beer, code) = await AddCanAsync();
        var photo = await api.PhotographAsync(beer);

        using var corrected = await _adrien.PutAsJsonAsync(
            new Uri($"/codes/{code}/format", UriKind.Relative),
            new { format = "bottle33" },
            Cancelled);

        corrected.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await FindBeerAsync(beer)).Photos.Should().Equal(new BeerPhoto(BeerFormat.Can50, photo));
    }

    [Fact]
    public async Task Keeps_the_photo_of_a_member_when_its_code_goes_to_another_beer()
    {
        var (beer, code) = await AddCanAsync();
        var other = await api.AddBeerAsync();
        await ScanAsync(await AddSecondCodeAsync(beer), "can50");

        await CorrectFormatAsync(other, code, "bottle33", 33);

        (await _adrien.ReadAsync<CollectionResponse>("/me/collection")).Beers.Single(owned => owned.Id == beer.Value)
            .OwnPhotos.Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Can50);
    }

    [Fact]
    public async Task Leaves_the_photo_of_a_format_that_another_code_still_has()
    {
        var (beer, code) = await AddCanAsync();
        var photo = await api.PhotographAsync(beer);
        await AddSecondCodeAsync(beer);

        await CorrectFormatAsync(beer, code, "can44", 44);

        (await FindBeerAsync(beer)).Photos.Should().Equal(new BeerPhoto(BeerFormat.Can50, photo));
    }

    [Fact]
    public async Task Gathers_the_photos_of_two_beers_that_become_one()
    {
        var (kept, duplicate) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        var can = await api.PhotographAsync(kept);
        await api.PhotographAsync(duplicate);
        var bottle = await api.PhotographAsync(duplicate, BeerFormat.Bottle33);

        using var merged = await _admin.PostAsJsonAsync(
            new Uri("/admin/beers/merge", UriKind.Relative),
            new { kept = kept.Value, duplicate = duplicate.Value },
            Cancelled);

        merged.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await FindBeerAsync(kept)).Photos.Should().BeEquivalentTo(
            [new BeerPhoto(BeerFormat.Can50, can), new BeerPhoto(BeerFormat.Bottle33, bottle)]);
    }

    [Fact]
    public async Task Leaves_the_photos_when_the_beer_is_completed()
    {
        var beer = await api.AddBeerAsync();
        var photo = await api.PhotographAsync(beer);
        await api.InDatabaseAsync(context => context.Database.ExecuteSqlAsync(
            $"UPDATE beers SET photo = 'former' WHERE id = {beer.Value}",
            Cancelled));

        await api.FillAsync(beer);

        (await FindBeerAsync(beer)).Photos.Should().Equal(new BeerPhoto(BeerFormat.Can50, photo));
        (await api.InDatabaseAsync(context => context.Database
            .SqlQuery<string?>($"SELECT photo AS \"Value\" FROM beers WHERE id = {beer.Value}")
            .SingleAsync(Cancelled))).Should().Be("former");
    }

    private static CatalogPhotoResponse AddressesOf(Domain.Photos.PhotoName photo) =>
        new($"/api/photos/{photo.Value}/small", $"/api/photos/{photo.Value}/large");

    private static Uri AddressOf(BeerId beer, string format) =>
        new($"/me/collection/{beer.Value}/formats/{format}/photo", UriKind.Relative);

    private async Task<(BeerId Beer, Gtin Code)> AddCanAsync()
    {
        var code = SampleCodes.Next();
        await AddAsync(SampleForms.Addition(
            Guid.CreateVersion7(),
            code.Value,
            name: $"Canular {_name}",
            format: "can50",
            photo: CanPhoto));
        var beer = (await _adrien.ReadAsync<CollectionResponse>("/me/collection")).Beers.Single();
        return (new BeerId(beer.Id), code);
    }

    private async Task AddAsync(IReadOnlyDictionary<string, object> addition)
    {
        using var form = SampleForms.ContentOf(addition);
        using var response = await _adrien.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);
        response.EnsureSuccessStatusCode();
    }

    private async Task ScanAsync(Gtin code, string format)
    {
        using var response = await _adrien.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code.Value, format },
            Cancelled);
        response.EnsureSuccessStatusCode();
    }

    private async Task<HttpStatusCode> SendAsync(BeerId beer, string format)
    {
        using var form = SampleForms.ContentOf(SampleForms.SinglePhoto(BottlePhoto));
        using var response = await _adrien.PutAsync(AddressOf(beer, format), form, Cancelled);
        return response.StatusCode;
    }

    private async Task<Gtin> AddSecondCodeAsync(BeerId beer)
    {
        var code = SampleCodes.Next();
        await api.InDatabaseAsync(context =>
        {
            context.Add(BeerCode.Of(code, beer, BeerFormat.Can50, volumeCentiliters: 50));
            return context.SaveChangesAsync(Cancelled);
        });
        return code;
    }

    private async Task CorrectFormatAsync(BeerId beer, Gtin code, string format, int volumeCentiliters)
    {
        using var corrected = await _admin.PutAsJsonAsync(
            new Uri($"/admin/codes/{code}", UriKind.Relative),
            new { beer = beer.Value, isPack = false, format, volumeCentiliters },
            Cancelled);
        corrected.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task<OwnedBeerResponse> ReadBeerAsync(BeerId beer) =>
        (await _adrien.ReadAsync<CollectionResponse>("/me/collection")).Beers.Single(owned => owned.Id == beer.Value);

    private Task<byte[]> ReadAsync(string address) =>
        _adrien.GetByteArrayAsync(new Uri(address, UriKind.Relative), Cancelled);

    private Task<Beer> FindBeerAsync(BeerId beer) =>
        api.InDatabaseAsync(context => context.Beers.AsNoTracking().SingleAsync(stored => stored.Id == beer, Cancelled));
}
