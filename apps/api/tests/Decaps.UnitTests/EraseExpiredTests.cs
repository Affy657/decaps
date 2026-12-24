using AwesomeAssertions;
using Decaps.Application.Maintenance;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class EraseExpiredTests
{
    private static readonly DateTimeOffset Night = new(2026, 12, 25, 3, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset LongAgo = Night.AddHours(-1);
    private static readonly DateTimeOffset JustNow = LongAgo.AddSeconds(1);

    private static readonly Beer Blonde = new()
    {
        Id = new BeerId(Guid.CreateVersion7()),
        Name = "La Factice Blonde",
        Brand = "La Factice",
        Variant = "Blonde",
        Color = BeerColor.Blonde,
    };

    private readonly InMemoryCollectionStore _collections = new(Blonde);

    [Fact]
    public async Task Erases_a_beer_removed_for_an_hour()
    {
        var collected = Collect();
        collected.Remove(LongAgo);

        await EraseAsync(collected);

        _collections.IsEmpty.Should().BeTrue();
    }

    [Fact]
    public async Task Leaves_an_hour_to_undo_a_removal()
    {
        var collected = Collect();
        collected.RemoveFormat(BeerFormat.Can50, LongAgo);
        collected.Remove(JustNow);

        await EraseAsync(collected);

        collected.Restore();
        collected.Formats.Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Can33);
        collected.RestoreFormat(BeerFormat.Can50).Should().BeFalse();
    }

    [Fact]
    public async Task Leaves_a_beer_that_comes_back_meanwhile()
    {
        var removed = Collect();
        removed.Remove(LongAgo);
        var restored = Collect();
        _collections.SavedMeanwhile = restored;

        await EraseAsync(removed);

        _collections.Stored.Should().BeSameAs(restored);
        restored.Formats.Should().HaveCount(2);
    }

    private static CollectedBeer Collect()
    {
        var collected = CollectedBeer.Uncap(new MemberId(Guid.CreateVersion7()), Blonde.Id, ScanOf(BeerFormat.Can33));
        collected.Add(ScanOf(BeerFormat.Can50));
        return collected;
    }

    private static BeerScan ScanOf(BeerFormat format)
    {
        Gtin.TryCreate("02000000000015", out var code);
        return new BeerScan(new ScanId(Guid.CreateVersion7()), code, format, LongAgo.AddDays(-1));
    }

    private Task EraseAsync(CollectedBeer collected)
    {
        _collections.Stored = collected;
        return new EraseExpired(new ExpiredData(collected), _collections, new FixedTime(Night))
            .ExecuteAsync(TestContext.Current.CancellationToken);
    }

    private sealed class ExpiredData(CollectedBeer collected) : IExpiredData
    {
        public Task EraseSessionsAsync(DateTimeOffset until, CancellationToken cancellationToken) => Task.CompletedTask;

        public Task EraseSignUpsAsync(DateTimeOffset until, CancellationToken cancellationToken) => Task.CompletedTask;

        public Task EraseGoogleReturnsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task EraseLoginCodesAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task<IReadOnlyList<RemovedBeer>> ReadRemovedBeersAsync(
            DateTimeOffset until,
            CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyList<RemovedBeer>>([new RemovedBeer(collected.MemberId, collected.BeerId)]);
    }
}
