using Decaps.Application.Collections;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryCollections(InMemoryCatalog catalog) : ICollectionStore
{
    private readonly List<CollectedBeer> _stored = [];

    public Task<CollectedBeer?> FindAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        Task.FromResult(_stored.Find(collected => collected.MemberId == member && collected.BeerId == beer));

    public Task<CollectedBeer?> FindForScanAsync(
        MemberId member,
        BeerId beer,
        ScanId scan,
        CancellationToken cancellationToken) => FindAsync(member, beer, cancellationToken);

    public Task<bool> TrySaveAsync(CollectedBeer collected, CancellationToken cancellationToken)
    {
        if (!_stored.Contains(collected))
        {
            _stored.Add(collected);
        }

        return Task.FromResult(true);
    }

    public Task<OwnedBeers> ReadAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(new OwnedBeers([.. _stored.Where(collected => collected.MemberId == member).Select(View)], CatalogHelp.None, IsBlocked: false));

    private OwnedBeer View(CollectedBeer collected) => OwnedBeer.From(
        catalog.BeerOf(collected.BeerId),
        collected,
        hasOwnPhoto: false,
        isBlocked: false,
        new Dictionary<Gtin, BeerCode>());
}
