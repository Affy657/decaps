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
            _catalog.Add(new Beer { Id = new BeerId(Guid.CreateVersion7()), Name = $"La Factice {rank}" });
        }

        (await SearchAsync("  La   Factice ")).Should().HaveCount(5);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("L")]
    [InlineData("  ")]
    public async Task Suggests_nothing_before_two_letters(string? typed)
    {
        _catalog.Add(new Beer { Id = new BeerId(Guid.CreateVersion7()), Name = "La Factice Blonde" });

        (await SearchAsync(typed)).Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_out_a_beer_hidden_from_the_member()
    {
        var beer = new Beer { Id = new BeerId(Guid.CreateVersion7()), Name = "La Factice Blonde" };
        _catalog.Add(beer);
        _catalog.Hidden.Add(beer.Id);

        (await SearchAsync("La Factice")).Should().BeEmpty();
    }

    private Task<IReadOnlyList<Beer>> SearchAsync(string? typed) =>
        new SearchBeers(_catalog).ExecuteAsync(SampleMembers.Lucas.Id, typed, TestContext.Current.CancellationToken);
}
