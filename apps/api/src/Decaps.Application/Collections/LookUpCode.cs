using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class LookUpCode(
    IBeerCatalog catalog,
    ICollectionStore collections,
    ICorrections corrections,
    IFriendStore friends,
    NewBeerLimit limit)
{
    public async Task<ScanResult> ExecuteAsync(MemberId member, Gtin code, CancellationToken cancellationToken) =>
        await catalog.FindByCodeAsync(code, cancellationToken) switch
        {
            null => await limit.ReadWaitAsync(member, cancellationToken) is { } wait
                ? new ScanResult.LimitReached(Scanned: null, wait)
                : new ScanResult.UnknownCode(),
            { Code.IsPack: true } or { Beer: null } => new ScanResult.Pack(),
            { Beer: { } beer } match => await CompareAsync(
                member,
                match.Code,
                (await corrections.FindClaimedBeerAsync(member, code, cancellationToken) ?? beer).Id,
                cancellationToken),
        };

    private async Task<ScanResult> CompareAsync(
        MemberId member,
        BeerCode code,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        var collection = await collections.ReadAsync(member, cancellationToken);
        if (collection.Beers.FirstOrDefault(owned => owned.Beer.Id == beer) is not { } owned)
        {
            return await friends.ReadBeerAsync(member, beer, cancellationToken) is { } known
                ? new ScanResult.NotOwned(known, code.Format)
                : new ScanResult.UnknownCode();
        }

        return code.Format is { } format && owned.Formats.Any(kept => kept.Format == format)
            ? new ScanResult.Collected(
                ScanOutcome.AlreadyOwned,
                owned,
                format,
                !collection.IsBlocked && code.FormatPickedBy == member,
                collection)
            : new ScanResult.OtherFormatOwned(owned, code.Format);
    }
}
