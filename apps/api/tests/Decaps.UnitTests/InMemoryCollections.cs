using Decaps.Application.Collections;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

internal sealed class InMemoryCollections(InMemoryCatalog catalog) : ICollectionStore
{
    private readonly List<CollectedBeer> _stored = [];

    public List<DateTimeOffset> OtherAdditions { get; } = [];

    public Task<CollectedBeer?> FindAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        Task.FromResult(_stored.Find(collected => collected.MemberId == member && collected.BeerId == beer));

    public Task<CollectedBeer?> FindForScanAsync(
        MemberId member,
        BeerId beer,
        ScanId scan,
        CancellationToken cancellationToken) => FindAsync(member, beer, cancellationToken);

    public Task<bool> IsNeverSeenAsync(BeerId beer, MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(false);

    public Task<bool> TrySaveAsync(CollectedBeer collected, CancellationToken cancellationToken)
    {
        if (!_stored.Contains(collected))
        {
            _stored.Add(collected);
        }

        return Task.FromResult(true);
    }

    public Task<bool> TrySaveScanAsync(CollectedBeer collected, DateTimeOffset now, CancellationToken cancellationToken) =>
        TrySaveAsync(collected, cancellationToken);

    public Task<TimeSpan> ReadWaitAsync(MemberId member, DateTimeOffset now, CancellationToken cancellationToken) =>
        Task.FromResult(ScanLimits.WaitAfter(OtherAdditions, now));

    public Task<OwnedBeers> ReadAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(new OwnedBeers([.. _stored.Where(collected => collected.MemberId == member).Select(View)], CatalogHelp.None, IsBlocked: false));

    private OwnedBeer View(CollectedBeer collected) => OwnedBeer.From(
        catalog.BeerOf(collected.BeerId),
        collected,
        new Dictionary<BeerFormat, SentPhoto>(),
        new HashSet<BeerField>(),
        isBlocked: false,
        new Dictionary<Gtin, BeerCode>(),
        catalogFormats: []);
}
