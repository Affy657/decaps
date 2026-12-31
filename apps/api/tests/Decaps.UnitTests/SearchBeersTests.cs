using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class SearchBeersTests
{
    private readonly InMemoryCatalog _catalog = new();

    [Fact]
    public async Task Suggests_five_beers_at_most()
    {
        foreach (var rank in Enumerable.Range(1, 6))
        {
            Add($"La Factice {rank}");
        }

        (await SearchAsync("  La   Factice ")).Should().HaveCount(5);
        (await SearchAsync("La Factice", alcoholFree: false)).Should().HaveCount(5);
    }

    [Theory]
    [InlineData("La Factice")]
    [InlineData("La Factice Classique")]
    public async Task Suggests_every_beer_of_the_brand_that_is_named(string typed)
    {
        foreach (var rank in Enumerable.Range(1, 9))
        {
            Add($"La Factice {rank}", 5, "La Factice");
        }

        (await SearchAsync(typed, wholeBrand: true)).Should().HaveCount(9);
        (await SearchAsync(typed, alcoholFree: false, wholeBrand: true)).Should().HaveCount(9);
    }

    [Theory]
    [InlineData("La Factice", 5)]
    [InlineData("La Factice Classique", 0)]
    public async Task Keeps_to_the_look_alikes_unless_the_whole_brand_is_wanted(string typed, int count)
    {
        foreach (var rank in Enumerable.Range(1, 9))
        {
            Add($"La Factice {rank}", 5, "La Factice");
        }

        (await SearchAsync(typed)).Should().HaveCount(count);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("L")]
    [InlineData("  ")]
    public async Task Suggests_nothing_before_two_letters(string? typed)
    {
        Add("La Factice Blonde");

        (await SearchAsync(typed)).Should().BeEmpty();
    }

    [Theory]
    [InlineData("La Factice", null, new[] { "La Factice Blonde", "La Factice 0,0 %", "La Factice Mystère" })]
    [InlineData("La Factice", true, new[] { "La Factice 0,0 %" })]
    [InlineData("La Factice sans alcool", null, new[] { "La Factice 0,0 %" })]
    [InlineData("La Factice", false, new[] { "La Factice Blonde", "La Factice Mystère" })]
    public async Task Never_mixes_a_beer_without_alcohol_with_the_others(string typed, bool? alcoholFree, string[] names)
    {
        Add("La Factice Blonde", 5.5m);
        Add("La Factice 0,0 %", 0);
        Add("La Factice Mystère");

        (await SearchAsync(typed, alcoholFree)).Select(suggested => suggested.Beer.Name).Should().Equal(names);
    }

    [Fact]
    public async Task Finds_the_beer_without_alcohol_behind_many_others()
    {
        foreach (var rank in Enumerable.Range(1, 9))
        {
            Add($"La Factice {rank}", 5);
        }

        Add("La Factice Zéro", 0);

        (await SearchAsync("La Factice", alcoholFree: true)).Should().ContainSingle().Which.Beer.Name.Should().Be("La Factice Zéro");
    }

    [Theory]
    [InlineData(null)]
    [InlineData(false)]
    public async Task Leaves_out_a_beer_hidden_from_the_member(bool? alcoholFree)
    {
        _catalog.Hidden.Add(Add("La Factice Blonde"));

        (await SearchAsync("La Factice", alcoholFree)).Should().BeEmpty();
    }

    [Theory]
    [InlineData(true, "La Factice Brune")]
    [InlineData(false, "La Factice Blonde", "La Factice Brune")]
    public async Task Leaves_out_the_beer_that_the_scanned_code_is_waiting_for(bool isWrittenAhead, params string[] names)
    {
        var blonde = Add("La Factice Blonde");
        Add("La Factice Brune");
        var code = SampleCodes.Next();
        _catalog.Add(BeerCode.Of(code, blonde, BeerFormat.Can33, 33));
        if (isWrittenAhead)
        {
            _catalog.WrittenAhead.Add(blonde);
        }

        (await SearchAsync("La Factice", code: code)).Select(suggested => suggested.Beer.Name).Should().Equal(names);
    }

    private BeerId Add(string name, decimal? strength = null, string? brand = null)
    {
        var beer = new Beer
        {
            Id = new BeerId(Guid.CreateVersion7()),
            Name = name,
            Brand = brand,
            AlcoholByVolume = strength,
        };
        _catalog.Add(beer);
        return beer.Id;
    }

    private Task<IReadOnlyList<SuggestedBeer>> SearchAsync(
        string? typed,
        bool? alcoholFree = null,
        Gtin? code = null,
        bool wholeBrand = false) =>
        new SearchBeers(_catalog).ExecuteAsync(
            SampleMembers.Lucas.Id,
            typed,
            alcoholFree,
            code,
            wholeBrand,
            TestContext.Current.CancellationToken);
}
