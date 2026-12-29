using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Api.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class ExtraEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string ExtrasPath = "/me/extras";

    private static readonly string GullPath = $"{ExtrasPath}/{PostgresApiFixture.Gull.Value}";

    private HttpClient _adrien = new();

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync();
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Starts_without_any_extra()
    {
        (await ReadAsync()).Should().BeEmpty();
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Says_that_the_can_is_not_a_beer_and_adds_nothing(bool asksToAdd)
    {
        var answer = asksToAdd ? await AskToAddAsync() : await LookUpAsync();

        answer.GetProperty("outcome").GetString().Should().Be("notABeer");
        answer.GetProperty("extra").GetProperty("name").GetString().Should().Be("Turbo Mouette Original");
        answer.GetProperty("extra").GetProperty("family").GetString().Should().Be("energyDrink");
        answer.GetProperty("owned").ValueKind.Should().Be(JsonValueKind.Null);
        (await ReadAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Keeps_the_can_with_its_opinion()
    {
        var owned = await CollectAsync(rating: 3.5m, liked: true);

        var gull = owned.Should().ContainSingle().Which;
        gull.Extra.Family.Should().Be(ExtraFamily.EnergyDrink);
        gull.Extra.Format.Should().Be(BeerFormat.SlimCan25);
        gull.Should().Match<OwnedExtraResponse>(extra => extra.Rating == 3.5m && extra.Liked);
        (await ReadAsync()).Should().BeEquivalentTo(owned);
    }

    [Fact]
    public async Task Shows_the_kept_can_when_it_is_scanned_again()
    {
        await CollectAsync(rating: 4, liked: true);

        var owned = (await LookUpAsync()).GetProperty("owned");

        owned.GetProperty("rating").GetDecimal().Should().Be(4);
        owned.GetProperty("liked").GetBoolean().Should().BeTrue();
    }

    [Fact]
    public async Task Changes_the_opinion_without_moving_the_date()
    {
        var added = (await CollectAsync(rating: 2, liked: true)).Single();

        var changed = (await CollectAsync(rating: null, liked: false)).Single();

        changed.Should().Be(added with { Rating = null, Liked = false });
    }

    [Fact]
    public async Task Shows_the_latest_can_first()
    {
        var second = new ExtraId(Guid.CreateVersion7());
        await api.InDatabaseAsync(async context =>
        {
            var gull = await context.Extras.AsNoTracking()
                .SingleAsync(extra => extra.Id == PostgresApiFixture.Gull, TestContext.Current.CancellationToken);
            context.Add(gull with { Id = second });
            return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        await CollectAsync(rating: null, liked: false);
        using var response = await PutAsync($"{ExtrasPath}/{second.Value}", new { rating = 1, liked = false });

        (await ReadAsync()).ConvertAll(owned => owned.Extra.Id)
            .Should().Equal(second.Value, PostgresApiFixture.Gull.Value);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(3.7)]
    [InlineData(6)]
    public async Task Refuses_a_rating_that_the_stars_cannot_show(double rating)
    {
        using var response = await PutAsync(GullPath, new { rating, liked = false });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ReadAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Forgets_the_can_that_the_member_removes()
    {
        await CollectAsync(rating: null, liked: false);

        (await RemoveAsync()).Should().Be(HttpStatusCode.NoContent);
        (await RemoveAsync()).Should().Be(HttpStatusCode.NotFound);
        (await ReadAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_the_beers_and_the_experience_as_they_are()
    {
        var before = await _adrien.ReadAsync<CollectionResponse>("/me/collection");

        await CollectAsync(rating: 5, liked: true);

        (await _adrien.ReadAsync<CollectionResponse>("/me/collection")).Should().BeEquivalentTo(before);
    }

    [Fact]
    public async Task Keeps_the_cans_of_each_member_apart()
    {
        using var other = await api.CreateMemberClientAsync(extra: PostgresApiFixture.Gull);

        (await ReadAsync()).Should().BeEmpty();
        (await RemoveAsync()).Should().Be(HttpStatusCode.NotFound);
        (await other.ReadAsync<List<OwnedExtraResponse>>(ExtrasPath)).Should().ContainSingle();
    }

    private Task<List<OwnedExtraResponse>> ReadAsync() => _adrien.ReadAsync<List<OwnedExtraResponse>>(ExtrasPath);

    private async Task<List<OwnedExtraResponse>> CollectAsync(decimal? rating, bool liked)
    {
        using var response = await PutAsync(GullPath, new { rating, liked });
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        return await response.Content.ReadFromJsonAsync<List<OwnedExtraResponse>>(
            ApiJson.Options,
            TestContext.Current.CancellationToken) ?? [];
    }

    private Task<HttpResponseMessage> PutAsync(string path, object body) =>
        _adrien.PutAsJsonAsync(new Uri(path, UriKind.Relative), body, TestContext.Current.CancellationToken);

    private async Task<HttpStatusCode> RemoveAsync()
    {
        using var response = await _adrien.DeleteAsync(
            new Uri(GullPath, UriKind.Relative),
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private Task<JsonElement> LookUpAsync() =>
        _adrien.ReadAsync<JsonElement>($"/codes/{PostgresApiFixture.GullCode}");

    private async Task<JsonElement> AskToAddAsync()
    {
        using var response = await _adrien.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = PostgresApiFixture.GullCode, format = (string?)null },
            TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
    }
}
