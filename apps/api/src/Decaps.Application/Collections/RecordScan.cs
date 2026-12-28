using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class RecordScan(
    IBeerCatalog catalog,
    ICollectionStore collections,
    ICorrections corrections,
    AnnounceTasting announceTasting,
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

        return await TryCollectAsync(request, beer, match.Code, format, cancellationToken);
    }

    private async Task<ScanResult.Collected?> TryCollectAsync(
        ScanRequest request,
        Beer beer,
        BeerCode code,
        BeerFormat format,
        CancellationToken cancellationToken)
    {
        var scan = new BeerScan(request.Scan, request.Code, format, time.GetUtcNow());
        if (await TrySaveAsync(request.Member, beer.Id, scan, cancellationToken) is not { } collected)
        {
            return null;
        }

        var kept = collected.FormatOf(scan.Id) ?? format;
        if (code.Format is null)
        {
            await catalog.FillFormatAsync(request.Code, kept, request.Member, cancellationToken);
        }

        var collection = await collections.ReadAsync(request.Member, cancellationToken);
        var owned = collection.Beers.FirstOrDefault(candidate => candidate.Beer.Id == collected.BeerId)
            ?? OwnedBeer.From(
                beer,
                collected,
                hasOwnPhoto: false,
                collection.IsBlocked,
                new Dictionary<Gtin, BeerCode> { [request.Code] = code });
        var outcome = collected.OutcomeOf(scan.Id);
        return new ScanResult.Collected(
            outcome,
            owned,
            kept,
            !collection.IsBlocked && (code.Format is null || code.FormatPickedBy == request.Member),
            collection,
            outcome == ScanOutcome.NewBeer ? await announceTasting.ExecuteAsync(request.Member, owned.Beer) : []);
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
