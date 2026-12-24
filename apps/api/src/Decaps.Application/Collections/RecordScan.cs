using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Collections;

public sealed class RecordScan(IBeerCatalog catalog, ICollectionStore collections, TimeProvider time)
{
    public async Task<ScanResult> ExecuteAsync(ScanRequest request, CancellationToken cancellationToken)
    {
        var match = await catalog.FindByCodeAsync(request.Code, cancellationToken);
        if (match is null)
        {
            return new ScanResult.UnknownCode();
        }

        if (match.Code.IsPack || match.Beer is null)
        {
            return new ScanResult.Pack();
        }

        return (match.Code.Format ?? request.ChosenFormat) is { } format
            ? await CollectAsync(request, match.Beer, match.Code.VolumeCentiliters, format, cancellationToken)
            : new ScanResult.FormatNeeded(match.Beer);
    }

    private async Task<ScanResult.Collected> CollectAsync(
        ScanRequest request,
        Beer beer,
        decimal? volume,
        BeerFormat format,
        CancellationToken cancellationToken)
    {
        var scan = new BeerScan(request.Scan, request.Code, format, time.GetUtcNow());
        var collected = await SaveAsync(request, beer.Id, scan, cancellationToken);
        var collection = await collections.ReadAsync(request.Member, cancellationToken);
        var owned = collection.Beers.FirstOrDefault(candidate => candidate.Beer.Id == beer.Id)
            ?? OwnedBeer.From(beer, collected, hasOwnPhoto: false, new Dictionary<Gtin, decimal?> { [request.Code] = volume });
        return new ScanResult.Collected(
            collected.OutcomeOf(scan.Id),
            owned,
            collected.FormatOf(scan.Id) ?? format,
            collection);
    }

    private async Task<CollectedBeer> SaveAsync(
        ScanRequest request,
        BeerId beer,
        BeerScan scan,
        CancellationToken cancellationToken)
    {
        while (true)
        {
            var collected = await collections.FindAsync(request.Member, beer, cancellationToken);
            var isChanged = collected is null || collected.Add(scan);
            collected ??= CollectedBeer.Uncap(request.Member, beer, scan);
            if (!isChanged || await collections.TrySaveAsync(collected, cancellationToken))
            {
                return collected;
            }
        }
    }
}
