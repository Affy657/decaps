using Decaps.Application.Beers;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class ReadCode(IBeerCatalog catalog, ICorrections corrections, NewBeerLimit limit)
{
    public async Task<CodeReading> ExecuteAsync(MemberId member, Gtin code, CancellationToken cancellationToken)
    {
        var match = await catalog.FindByCodeAsync(code, cancellationToken);
        if (match is null)
        {
            return new CodeReading.Refused(
                await limit.ReadWaitAsync(member, cancellationToken) is { } wait
                    ? new ScanResult.LimitReached(Scanned: null, wait)
                    : new ScanResult.UnknownCode());
        }

        if (match.Code.IsPack || match.Beer is null)
        {
            return new CodeReading.Refused(new ScanResult.Pack());
        }

        var claimed = await corrections.FindClaimedBeerAsync(member, code, cancellationToken);
        return new CodeReading.Known(match.Code, claimed ?? match.Beer);
    }
}
