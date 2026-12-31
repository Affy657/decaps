using Decaps.Application.Additions;
using Decaps.Application.Beers;
using Decaps.Application.Extras;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class ReadCode(
    IBeerCatalog catalog,
    ICorrections corrections,
    IAdditionStore additions,
    IExtraStore extras,
    NewBeerLimit limit)
{
    public async Task<CodeReading> ExecuteAsync(MemberId member, Gtin code, CancellationToken cancellationToken)
    {
        var match = await catalog.FindByCodeAsync(code, cancellationToken);
        if (match is null)
        {
            return new CodeReading.Refused(await ReadOutsideBeersAsync(member, code, cancellationToken));
        }

        if (match.Code.IsPack || match.Beer is null)
        {
            return new CodeReading.Refused(new ScanResult.Pack());
        }

        var claimed = await corrections.FindClaimedBeerAsync(member, code, cancellationToken);
        return claimed is null && await catalog.IsToFindAsync(match.Beer.Id, cancellationToken)
            ? new CodeReading.Refused(await AskWithinLimitAsync(member, match.Beer, cancellationToken))
            : new CodeReading.Known(match.Code, claimed ?? match.Beer);
    }

    public async Task<ScanResult> AskForBeerAsync(
        MemberId member,
        Beer? writtenAhead,
        CancellationToken cancellationToken) =>
        new ScanResult.UnknownCode(
            IsFirstAddition: !await additions.HasAddedCodeAsync(member, cancellationToken),
            writtenAhead);

    private async Task<ScanResult> ReadOutsideBeersAsync(MemberId member, Gtin code, CancellationToken cancellationToken)
    {
        var extra = await extras.FindByCodeAsync(member, code, cancellationToken);
        if (extra is { IsToFind: false })
        {
            return new ScanResult.NotABeer(extra);
        }

        var answer = await AskWithinLimitAsync(member, writtenAhead: null, cancellationToken);
        return answer is ScanResult.UnknownCode unknown ? unknown with { IsExtra = extra is not null } : answer;
    }

    private async Task<ScanResult> AskWithinLimitAsync(
        MemberId member,
        Beer? writtenAhead,
        CancellationToken cancellationToken) =>
        await limit.ReadWaitAsync(member, cancellationToken) is { } wait
            ? new ScanResult.LimitReached(Scanned: null, wait)
            : await AskForBeerAsync(member, writtenAhead, cancellationToken);
}
