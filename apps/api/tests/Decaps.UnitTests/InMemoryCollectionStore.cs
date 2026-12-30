using Decaps.Application.Collections;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

internal sealed class InMemoryCollectionStore(Beer entry) : ICollectionStore
{
    public CollectedBeer? Stored { get; set; }

    public CollectedBeer? SavedMeanwhile { get; set; }

    public bool RefusesEverySave { get; set; }

    public bool IsBlocked { get; set; }

    public bool IsNeverSeen { get; set; }

    public List<DateTimeOffset> OtherAdditions { get; } = [];

    public Action? BeforeScanSaved { get; set; }

    public bool IsEmpty => Stored is null;

    public Task<CollectedBeer?> FindAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        Task.FromResult(Stored);

    public Task<CollectedBeer?> FindForScanAsync(
        MemberId member,
        BeerId beer,
        ScanId scan,
        CancellationToken cancellationToken) => FindAsync(member, beer, cancellationToken);

    public Task<bool> IsNeverSeenAsync(BeerId beer, MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(IsNeverSeen);

    public Task<bool> TrySaveAsync(CollectedBeer collected, CancellationToken cancellationToken)
    {
        if (RefusesEverySave)
        {
            return Task.FromResult(false);
        }

        var isFree = SavedMeanwhile is null;
        Stored = SavedMeanwhile ?? (collected.IsForgotten ? null : collected);
        SavedMeanwhile = null;
        return Task.FromResult(isFree);
    }

    public async Task<bool> TrySaveScanAsync(CollectedBeer collected, DateTimeOffset now, CancellationToken cancellationToken)
    {
        BeforeScanSaved?.Invoke();
        return await ReadWaitAsync(collected.MemberId, now, cancellationToken) <= TimeSpan.Zero
            && await TrySaveAsync(collected, cancellationToken);
    }

    public Task<TimeSpan> ReadWaitAsync(MemberId member, DateTimeOffset now, CancellationToken cancellationToken) =>
        Task.FromResult(ScanLimits.WaitAfter(OtherAdditions, now));

    public Task<OwnedBeers> ReadAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(new OwnedBeers(Stored is { IsOwned: true } owned ? [View(owned)] : [], CatalogHelp.None, IsBlocked));

    private OwnedBeer View(CollectedBeer collected) =>
        OwnedBeer.From(entry, collected, new Dictionary<BeerFormat, SentPhoto>(), new HashSet<BeerField>(), IsBlocked, new Dictionary<Gtin, BeerCode>(), catalogFormats: []);
}
