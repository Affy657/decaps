using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Collections;

public sealed class RecordScan(
    IBeerCatalog catalog,
    ICollectionStore collections,
    ReadCode readCode,
    NewBeerLimit limit,
    AnnounceTasting announceTasting,
    TimeProvider time)
{
    public Task<ScanResult> ExecuteAsync(ScanRequest request, CancellationToken cancellationToken) =>
        Attempts.UntilAnsweredAsync(() => TryRecordAsync(request, cancellationToken));

    private async Task<ScanResult?> TryRecordAsync(ScanRequest request, CancellationToken cancellationToken)
    {
        var reading = await readCode.ExecuteAsync(request.Member, request.Code, cancellationToken);
        return reading switch
        {
            CodeReading.Refused refused => refused.Answer,
            CodeReading.Known(var code, var beer) => (code.Format ?? request.ChosenFormat) is { } format
                ? await TryCollectAsync(request, beer, code, format, cancellationToken)
                : await AskForFormatAsync(request.Member, beer, cancellationToken),
            _ => throw new InvalidOperationException($"Unknown reading: {reading}"),
        };
    }

    private async Task<ScanResult> AskForFormatAsync(MemberId member, Beer beer, CancellationToken cancellationToken)
    {
        var isOwned = (await collections.FindAsync(member, beer.Id, cancellationToken))?.IsOwned == true;
        return !isOwned && await limit.ReadWaitAsync(member, cancellationToken) is { } wait
            ? await RefuseAsync(new ScannedBeer(beer, Format: null, VolumeCentiliters: null), wait, cancellationToken)
            : new ScanResult.FormatNeeded(beer);
    }

    private async Task<ScanResult> RefuseAsync(ScannedBeer scanned, TimeSpan wait, CancellationToken cancellationToken) =>
        new ScanResult.LimitReached(
            await catalog.IsToFindAsync(scanned.Beer.Id, cancellationToken) ? null : scanned,
            wait);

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
            if (await limit.ReadWaitAsync(request.Member, cancellationToken) is { } wait)
            {
                return await RefuseAsync(new ScannedBeer(beer, format, code.VolumeCentiliters), wait, cancellationToken);
            }

            if (await TrySaveAsync(request, beer.Id, collected, scan, cancellationToken) is not { } saved)
            {
                return null;
            }

            collected = saved;
        }
        else if (request.Opinion is { } opinion
            && collected.Judge(opinion)
            && !await collections.TrySaveAsync(collected, cancellationToken))
        {
            return null;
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
                new Dictionary<BeerFormat, SentPhoto>(),
                new HashSet<BeerField>(),
                collection.IsBlocked,
                new Dictionary<Gtin, BeerCode> { [request.Code] = code },
                catalogFormats: []);
        var outcome = collected.OutcomeOf(request.Scan);
        return new ScanResult.Collected(
            outcome,
            owned,
            outcome == ScanOutcome.NewBeer && collected.IsDiscovery,
            kept,
            !collection.IsBlocked && (code.Format is null || code.FormatPickedBy == request.Member),
            collection,
            outcome == ScanOutcome.NewBeer ? await announceTasting.ExecuteAsync(request.Member, owned.Beer) : []);
    }

    private async Task<CollectedBeer?> TrySaveAsync(
        ScanRequest request,
        BeerId beer,
        CollectedBeer? known,
        BeerScan scan,
        CancellationToken cancellationToken)
    {
        var member = request.Member;
        known?.Add(scan);
        var collected = known ?? CollectedBeer.Uncap(member, beer, scan);
        if (request.Opinion is { } opinion)
        {
            collected.Judge(opinion);
        }

        if (collected.ScanId == scan.Id && await collections.IsNeverSeenAsync(beer, member, cancellationToken))
        {
            collected.Discover();
        }

        var isSaved = await limit.AppliesToAsync(member, cancellationToken)
            ? await collections.TrySaveScanAsync(collected, scan.At, cancellationToken)
            : await collections.TrySaveAsync(collected, cancellationToken);
        return isSaved ? collected : null;
    }
}
