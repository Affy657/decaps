using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class PublicBeerEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Shows_a_visitor_a_beer_and_its_totals_without_naming_anyone()
    {
        var beer = await api.AddBeerAsync();
        using var fan = await api.CreateMemberClientAsync(collected: beer);
        using var other = await api.CreateMemberClientAsync(collected: beer);
        using var last = await api.CreateMemberClientAsync(collected: beer);
        await RateAsync(fan, beer, 5);
        await RateAsync(other, beer, 4);
        await RateAsync(last, beer, 4.5m);
        await LikeAsync(fan, beer);
        await fan.DescribeAsync(beer, new { bitter = 5 });
        await other.DescribeAsync(beer, new { bitter = 4 });
        await last.DescribeAsync(beer, new { bitter = 3 });

        var shown = await ReadAsync<PublicBeerResponse>(beer, HttpStatusCode.OK);

        shown.Should().BeEquivalentTo(new PublicBeerResponse(
            "Postiche Lune",
            Style: null,
            BeerColor.Brown,
            AlcoholByVolume: null,
            CatalogPhoto: null,
            CatalogPhotos: [],
            [BeerFormat.Can50],
            new BeerTotalsResponse(MemberCount: 3, RatingCount: 3, AverageRating: 4.5m, LikeCount: 1),
            IsToFind: false,
            new TasteProfileResponse(Members: 3, Bitter: 4, Sweet: null, Sour: null, Fruity: null, Roasted: null)));
    }

    [Fact]
    public async Task Does_not_show_a_visitor_the_rating_the_heart_nor_the_taste_of_a_single_member()
    {
        var beer = await api.AddBeerAsync();
        using var member = await api.CreateMemberClientAsync(collected: beer);
        await RateAsync(member, beer, 5);
        await LikeAsync(member, beer);
        await member.DescribeAsync(beer, new { bitter = 5 });

        var shown = await ReadAsync<PublicBeerResponse>(beer, HttpStatusCode.OK);

        shown.Totals.Should().Be(new BeerTotalsResponse(MemberCount: 1, RatingCount: 1, AverageRating: null, LikeCount: null));
        shown.TasteProfile.Should().BeNull();
    }

    [Fact]
    public async Task Shows_a_beer_that_nobody_has()
    {
        var beer = await api.AddBeerAsync();

        var shown = await ReadAsync<PublicBeerResponse>(beer, HttpStatusCode.OK);

        shown.Formats.Should().BeEmpty();
        shown.Totals.Should().Be(new BeerTotalsResponse(MemberCount: 0, RatingCount: 0, AverageRating: null, LikeCount: null));
    }

    [Fact]
    public async Task Forgets_the_opinion_of_a_member_who_removed_the_beer()
    {
        var beer = await api.AddBeerAsync();
        using var member = await api.CreateMemberClientAsync(collected: beer);
        await RateAsync(member, beer, 5);
        using var removed = await member.DeleteAsync(PathOf(beer), TestContext.Current.CancellationToken);
        removed.EnsureSuccessStatusCode();

        var shown = await ReadAsync<PublicBeerResponse>(beer, HttpStatusCode.OK);

        shown.Totals.Should().Be(new BeerTotalsResponse(MemberCount: 0, RatingCount: 0, AverageRating: null, LikeCount: null));
    }

    [Fact]
    public async Task Puts_the_most_common_format_first()
    {
        var beer = await api.AddBeerAsync();
        var can = (await api.AddCodeAsync(beer)).Value;
        var bottle = (await api.AddCodeAsync(beer)).Value;
        using var first = await api.CreateMemberClientAsync();
        using var second = await api.CreateMemberClientAsync();
        await first.ScanAsync(can, "can50");
        await first.ScanAsync(bottle, "bottle33");
        await second.ScanAsync(bottle, "bottle33");

        (await ReadAsync<PublicBeerResponse>(beer, HttpStatusCode.OK))
            .Formats.Should().Equal(BeerFormat.Bottle33, BeerFormat.Can50);
    }

    [Fact]
    public async Task Hides_a_new_beer_until_it_is_checked()
    {
        using var member = await api.CreateMemberClientAsync();
        using var form = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), SampleCodes.Next().Value, name: "Canular Cerise"));
        using var added = await member.PostAsync(
            new Uri("/codes", UriKind.Relative),
            form,
            TestContext.Current.CancellationToken);
        added.EnsureSuccessStatusCode();
        var addition = await api.InDatabaseAsync(context =>
            context.Additions.SingleAsync(TestContext.Current.CancellationToken));
        var beer = addition.BeerId!.Value;

        (await ReadAsync<ApiProblem>(beer, HttpStatusCode.NotFound)).Code.Should().Be(ErrorCode.Unexpected);
        (await member.ReadAsync<BeerResponse>($"/api/beers/{beer.Value}")).IsChecked.Should().BeFalse();

        using var admin = await api.CreateAdminClientAsync();
        using var approved = await admin.PutAsync(
            new Uri($"/admin/additions/{addition.Id.Value}/approval", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        approved.EnsureSuccessStatusCode();

        (await ReadAsync<PublicBeerResponse>(beer, HttpStatusCode.OK)).Name.Should().Be("Canular Cerise");
        (await member.ReadAsync<BeerResponse>($"/api/beers/{beer.Value}")).IsChecked.Should().BeTrue();
    }

    [Fact]
    public async Task Says_when_the_beer_does_not_exist() =>
        (await ReadAsync<ApiProblem>(new BeerId(Guid.CreateVersion7()), HttpStatusCode.NotFound))
            .Code.Should().Be(ErrorCode.Unexpected);

    [Fact]
    public async Task Presents_the_beer_to_the_conversation_where_the_link_is_sent()
    {
        var beer = await api.AddBeerAsync();

        var (status, response) = await OpenAsync($"/beers/{beer.Value}");

        status.Should().Be(HttpStatusCode.OK);
        response.Should().Contain("<title>Postiche Lune</title>")
            .And.Contain($"<meta property=\"og:url\" content=\"http://localhost:5183/beers/{beer.Value}\" />")
            .And.Contain("<meta name=\"robots\" content=\"noindex\" />")
            .And.Contain("<div id=\"root\"></div>");
    }

    [Theory]
    [InlineData("/beers/01890000-0000-7000-8000-000000000000")]
    [InlineData("/beers/lune")]
    public async Task Opens_the_app_as_it_is_when_no_beer_has_this_address(string address)
    {
        var (status, response) = await OpenAsync(address);

        status.Should().Be(HttpStatusCode.NotFound);
        response.Should().Be(SampleWebPage.Html);
    }

    private static Uri PathOf(BeerId beer, string action = "") =>
        new($"/me/collection/{beer.Value}{action}", UriKind.Relative);

    private static async Task RateAsync(HttpClient member, BeerId beer, decimal rating)
    {
        using var rated = await member.PutAsJsonAsync(
            PathOf(beer, "/rating"),
            new { rating },
            TestContext.Current.CancellationToken);
        rated.EnsureSuccessStatusCode();
    }

    private static async Task LikeAsync(HttpClient member, BeerId beer)
    {
        using var liked = await member.PutAsync(PathOf(beer, "/like"), content: null, TestContext.Current.CancellationToken);
        liked.EnsureSuccessStatusCode();
    }

    private async Task<T> ReadAsync<T>(BeerId beer, HttpStatusCode expected)
    {
        using var visitor = api.CreateClient();
        return await visitor.ReadAsync<T>($"/beers/{beer.Value}/public", expected);
    }

    private async Task<(HttpStatusCode Status, string Html)> OpenAsync(string address)
    {
        using var visitor = api.CreateClient();
        using var response = await visitor.GetAsync(
            new Uri(address, UriKind.Relative),
            TestContext.Current.CancellationToken);
        response.Headers.GetValues("X-Frame-Options").Should().Equal("DENY");
        return (response.StatusCode, await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
    }
}
