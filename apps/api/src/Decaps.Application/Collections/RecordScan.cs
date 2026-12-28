using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Application.Members;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class RecordScan(
    IBeerCatalog catalog,
    ICollectionStore collections,
    ICorrections corrections,
    IMemberStore members,
    IAdminList admins,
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
            return await ReadWaitAsync(request.Member, cancellationToken) is { } wait
                ? new ScanResult.LimitReached(Scanned: null, wait)
                : new ScanResult.UnknownCode();
        }

        if (match.Code.IsPack || match.Beer is null)
        {
            return new ScanResult.Pack();
        }

        var beer = await corrections.FindClaimedBeerAsync(request.Member, request.Code, cancellationToken) ?? match.Beer;
        return (match.Code.Format ?? request.ChosenFormat) is { } format
            ? await TryCollectAsync(request, beer, match.Code, format, cancellationToken)
            : await AskForFormatAsync(request.Member, beer, cancellationToken);
    }

    private async Task<ScanResult> AskForFormatAsync(MemberId member, Beer beer, CancellationToken cancellationToken)
    {
        var isOwned = (await collections.FindAsync(member, beer.Id, cancellationToken))?.IsOwned == true;
        return !isOwned && await ReadWaitAsync(member, cancellationToken) is { } wait
            ? new ScanResult.LimitReached(new ScannedBeer(beer, Format: null, VolumeCentiliters: null), wait)
            : new ScanResult.FormatNeeded(beer);
    }

    private async Task<ScanResult?> TryCollectAsync(
        ScanRequest request,
        Beer beer,
        BeerCode code,
        BeerFormat format,
        CancellationToken cancellationToken)
    {
        var scan = new BeerScan(request.Scan, request.Code, format, time.GetUtcNow());
        var collected = await collections.FindForScanAsync(request.Member, beer.Id, scan.Id, cancellationToken);
        if (collected?.Has(scan) != true)
        {
            if (await ReadWaitAsync(request.Member, cancellationToken) is { } wait)
            {
                return new ScanResult.LimitReached(new ScannedBeer(beer, format, code.VolumeCentiliters), wait);
            }

            if (await TrySaveAsync(request.Member, beer.Id, collected, scan, cancellationToken) is not { } saved)
            {
                return null;
            }

            collected = saved;
        }

        var kept = collected.FormatOf(scan.Id) ?? format;
        if (code.Format is null)
        {
            await catalog.FillFormatAsync(request.Code, kept, request.Member, cancellationToken);
        }

        return await AnswerAsync(request, beer, code, collected, kept, cancellationToken);
    }

    private async Task<ScanResult.Collected> AnswerAsync(
        ScanRequest request,
        Beer beer,
        BeerCode code,
        CollectedBeer collected,
        BeerFormat kept,
        CancellationToken cancellationToken)
    {
        var collection = await collections.ReadAsync(request.Member, cancellationToken);
        var owned = collection.Beers.FirstOrDefault(candidate => candidate.Beer.Id == collected.BeerId)
            ?? OwnedBeer.From(
                beer,
                collected,
                hasOwnPhoto: false,
                collection.IsBlocked,
                new Dictionary<Gtin, BeerCode> { [request.Code] = code });
        var outcome = collected.OutcomeOf(request.Scan);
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
        CollectedBeer? known,
        BeerScan scan,
        CancellationToken cancellationToken)
    {
        known?.Add(scan);
        var collected = known ?? CollectedBeer.Uncap(member, beer, scan);
        var isSaved = await IsAdminAsync(member, cancellationToken)
            ? await collections.TrySaveAsync(collected, cancellationToken)
            : await collections.TrySaveScanAsync(collected, scan.At, cancellationToken);
        return isSaved ? collected : null;
    }

    private async Task<TimeSpan?> ReadWaitAsync(MemberId member, CancellationToken cancellationToken)
    {
        var wait = await collections.ReadWaitAsync(member, time.GetUtcNow(), cancellationToken);
        return wait > TimeSpan.Zero && !await IsAdminAsync(member, cancellationToken) ? wait : null;
    }

    private async Task<bool> IsAdminAsync(MemberId member, CancellationToken cancellationToken) =>
        admins.Contains((await members.ReadAsync(member, cancellationToken)).EmailHash);
}
