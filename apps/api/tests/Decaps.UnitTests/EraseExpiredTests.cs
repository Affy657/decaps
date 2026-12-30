using AwesomeAssertions;
using Decaps.Application.Maintenance;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class EraseExpiredTests
{
    private static readonly DateTimeOffset Night = new(2026, 12, 25, 3, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset LongAgo = Night.AddHours(-1);
    private static readonly DateTimeOffset JustNow = LongAgo.AddSeconds(1);

    private readonly InMemoryCollectionStore _collections = new(SampleBeers.Blonde);
    private readonly InMemoryPhotoStore _photos = new();
    private readonly List<PhotoName> _rejected = [];
    private Task _sessions = Task.CompletedTask;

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

    [Fact]
    public async Task Erases_the_photos_of_the_rejected_additions()
    {
        var rejected = _photos.Add(SamplePhotos.Jpeg(900, 1600));
        var kept = _photos.Add(SamplePhotos.Jpeg(900, 1600));
        _rejected.Add(rejected);

        await EraseAsync(Collect());

        _photos.Photos.Keys.Should().Equal(kept);
        _rejected.Should().BeEmpty();
    }

    [Fact]
    public async Task Goes_on_with_the_rest_when_a_step_fails()
    {
        _sessions = Task.FromException(new TimeoutException());
        var collected = Collect();
        collected.Remove(LongAgo);
        var (lost, rejected) = (PhotoName.Generate(), _photos.Add(SamplePhotos.Jpeg(900, 1600)));
        _photos.Unreachable = lost;
        _rejected.AddRange([lost, rejected]);

        var failure = await FluentActions.Awaiting(() => EraseAsync(collected)).Should().ThrowAsync<AggregateException>();

        failure.Which.InnerExceptions.Should().HaveCount(2);
        _collections.IsEmpty.Should().BeTrue();
        _rejected.Should().Equal(lost);
        _photos.Photos.Should().BeEmpty();
    }

    private static CollectedBeer Collect()
    {
        var collected = CollectedBeer.Uncap(new MemberId(Guid.CreateVersion7()), SampleBeers.Blonde.Id, ScanOf(BeerFormat.Can33));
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
        return new EraseExpired(new ExpiredData(collected, _rejected, _sessions), _collections, _photos, new FixedTime(Night))
            .ExecuteAsync(TestContext.Current.CancellationToken);
    }

    private sealed class ExpiredData(CollectedBeer collected, List<PhotoName> rejected, Task sessions) : IExpiredData
    {
        public Task EraseSessionsAsync(DateTimeOffset until, CancellationToken cancellationToken) => sessions;

        public Task EraseSignUpsAsync(DateTimeOffset until, CancellationToken cancellationToken) => Task.CompletedTask;

        public Task EraseGoogleReturnsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task EraseLoginCodesAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task EraseSignInAlertsAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task EraseSentNotificationsAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task EraseReceivedNotificationsAsync(DateTimeOffset receivedUntil, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task EraseAssistantAccessesAsync(DateTimeOffset approvedUntil, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task EraseSuspendedMembersAsync(
            DateTimeOffset suspendedUntil,
            DateTimeOffset now,
            CancellationToken cancellationToken) => Task.CompletedTask;

        public Task EraseExclusionsAsync(DateTimeOffset until, CancellationToken cancellationToken) => Task.CompletedTask;

        public Task EraseStrikesAsync(DateTimeOffset expiredUntil, CancellationToken cancellationToken) =>
            Task.CompletedTask;

        public Task EraseHandledReportsAsync(CancellationToken cancellationToken) => Task.CompletedTask;

        public Task EraseCheersWithoutBeerAsync(CancellationToken cancellationToken) => Task.CompletedTask;

        public Task<IReadOnlyList<PhotoName>> ReadUnusedPhotosAsync(
            DateTimeOffset announcedUntil,
            CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyList<PhotoName>>([.. rejected]);

        public Task ForgetPhotoAsync(PhotoName photo, CancellationToken cancellationToken) =>
            Task.FromResult(rejected.Remove(photo));

        public Task<IReadOnlyList<RemovedBeer>> ReadRemovedBeersAsync(
            DateTimeOffset until,
            CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyList<RemovedBeer>>([new RemovedBeer(collected.MemberId, collected.BeerId)]);
    }
}
