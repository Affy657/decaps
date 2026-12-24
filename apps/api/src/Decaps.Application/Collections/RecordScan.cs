using Decaps.Application.Beers;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class RecordScan(
    IBeerCatalog catalog,
    ICollectionStore collections,
    ICorrections corrections,
    TimeProvider time)
{
    public async Task<ScanResult> ExecuteAsync(ScanRequest request, CancellationToken cancellationToken)
    {
        while (true)
        {
            if (await TryRecordAsync(request, cancellationToken) is { } result)
            {
                return result;
            }
        }
    }

    private async Task<ScanResult?> TryRecordAsync(ScanRequest request, CancellationToken cancellationToken)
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

        var beer = await corrections.FindClaimedBeerAsync(request.Member, request.Code, cancellationToken) ?? match.Beer;
        if ((match.Code.Format ?? request.ChosenFormat) is not { } format)
        {
            return new ScanResult.FormatNeeded(beer);
        }

        var result = await TryCollectAsync(request, beer, match.Code.VolumeCentiliters, format, cancellationToken);
        if (result is not null && match.Code.Format is null)
        {
            await catalog.FillFormatAsync(request.Code, result.Format, cancellationToken);
        }

        return result;
    }

    private async Task<ScanResult.Collected?> TryCollectAsync(
        ScanRequest request,
        Beer beer,
        decimal? volume,
        BeerFormat format,
        CancellationToken cancellationToken)
    {
        var scan = new BeerScan(request.Scan, request.Code, format, time.GetUtcNow());
        if (await TrySaveAsync(request.Member, beer.Id, scan, cancellationToken) is not { } collected)
        {
            return null;
        }

        var collection = await collections.ReadAsync(request.Member, cancellationToken);
        var owned = collection.Beers.FirstOrDefault(candidate => candidate.Beer.Id == collected.BeerId)
            ?? OwnedBeer.From(beer, collected, hasOwnPhoto: false, new Dictionary<Gtin, decimal?> { [request.Code] = volume });
        return new ScanResult.Collected(
            collected.OutcomeOf(scan.Id),
            owned,
            collected.FormatOf(scan.Id) ?? format,
            collection);
    }

    private async Task<CollectedBeer?> TrySaveAsync(
        MemberId member,
        BeerId beer,
        BeerScan scan,
        CancellationToken cancellationToken)
    {
        var collected = await collections.FindForScanAsync(member, beer, scan.Id, cancellationToken);
        var isChanged = collected is null || collected.Add(scan);
        collected ??= CollectedBeer.Uncap(member, beer, scan);
        return !isChanged || await collections.TrySaveAsync(collected, cancellationToken) ? collected : null;
    }
}
