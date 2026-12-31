using Decaps.Application.Friends;
using Decaps.Application.Usage;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.Application.Collections;

public sealed class LookUpCode(
    ReadCode readCode,
    ICollectionStore collections,
    IFriendBeers friendBeers,
    ISentBeerStore sentBeers,
    IUsage usage,
    TimeProvider time)
{
    public async Task<ScanResult> ExecuteAsync(MemberId member, Gtin code, CancellationToken cancellationToken)
    {
        await usage.CountScanAsync(Week.Of(time.GetUtcNow()), cancellationToken);
        return await readCode.ExecuteAsync(member, code, cancellationToken) switch
        {
            CodeReading.Refused refused => refused.Answer,
            CodeReading.Known known => await CompareAsync(member, known.Code, known.Beer.Id, cancellationToken),
            var reading => throw new InvalidOperationException($"Unknown reading: {reading}"),
        };
    }

    private async Task<ScanResult> CompareAsync(
        MemberId member,
        BeerCode code,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        var collection = await collections.ReadAsync(member, cancellationToken);
        if (collection.Beers.FirstOrDefault(owned => owned.Beer.Id == beer) is not { } owned)
        {
            return await friendBeers.ReadBeerAsync(member, beer, cancellationToken) is { } known
                ? new ScanResult.NotOwned(
                    known with { IsHidden = false },
                    code.Format,
                    collection,
                    await collections.IsNeverSeenAsync(beer, member, cancellationToken),
                    await sentBeers.ReadSendersAsync(member, beer, cancellationToken))
                : await readCode.AskForBeerAsync(member, writtenAhead: null, cancellationToken);
        }

        return code.Format is { } format && owned.Formats.Any(kept => kept.Format == format)
            ? new ScanResult.Collected(
                ScanOutcome.AlreadyOwned,
                owned,
                IsDiscovery: false,
                format,
                !collection.IsBlocked && code.FormatPickedBy == member,
                collection,
                SentBy: [])
            : new ScanResult.OtherFormatOwned(owned, code.Format, collection);
    }
}
