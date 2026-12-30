using AwesomeAssertions;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class ChangeCollectedBeerTests
{
    private static readonly MemberId Adrien = new(Guid.CreateVersion7());
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    private readonly InMemoryCollectionStore _collections = new(SampleBeers.Blonde) { Stored = Collect() };

    [Fact]
    public async Task Says_when_the_beer_is_not_in_the_collection()
    {
        _collections.Stored = null;

        (await LikeAsync()).Should().BeFalse();
        (await RemoveAsync()).Should().BeFalse();
    }

    [Fact]
    public async Task Refuses_an_opinion_on_a_removed_beer()
    {
        await RemoveAsync();

        (await LikeAsync()).Should().BeFalse();
        _collections.Stored!.IsLiked.Should().BeFalse();
    }

    [Fact]
    public async Task Applies_an_opinion_on_top_of_a_change_that_crossed_it()
    {
        var changed = Collect();
        Rating.TryCreate(4, out var rating);
        changed.Rate(rating);
        _collections.SavedMeanwhile = changed;

        (await LikeAsync()).Should().BeTrue();

        _collections.Stored.Should().BeSameAs(changed);
        changed.IsLiked.Should().BeTrue();
        changed.Rating.Should().Be(rating);
    }

    [Fact]
    public async Task Removes_the_beer_even_when_another_change_crossed_it()
    {
        _collections.SavedMeanwhile = Collect();

        (await RemoveAsync()).Should().BeTrue();

        _collections.Stored!.IsOwned.Should().BeFalse();
    }

    [Fact]
    public async Task Gives_up_a_change_that_is_refused_again_and_again()
    {
        _collections.RefusesEverySave = true;

        await FluentActions.Awaiting(LikeAsync).Should().ThrowAsync<InvalidOperationException>();
    }

    private static CollectedBeer Collect()
    {
        Gtin.TryCreate("02000000000015", out var code);
        return CollectedBeer.Uncap(
            Adrien,
            SampleBeers.Blonde.Id,
            new BeerScan(new ScanId(Guid.CreateVersion7()), code, BeerFormat.Can33, Now));
    }

    private Task<bool> LikeAsync() =>
        new GiveOpinion(_collections).LikeAsync(Adrien, SampleBeers.Blonde.Id, isLiked: true, TestContext.Current.CancellationToken);

    private Task<bool> RemoveAsync() =>
        new RemoveCollected(_collections, new FixedTime(Now))
            .RemoveBeerAsync(Adrien, SampleBeers.Blonde.Id, TestContext.Current.CancellationToken);
}
