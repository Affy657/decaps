using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Collections;

public abstract record ScanResult
{
    private ScanResult()
    {
    }

    public sealed record UnknownCode : ScanResult;

    public sealed record Pack : ScanResult;

    public sealed record FormatNeeded(Beer Beer) : ScanResult;

    public sealed record Collected(
        ScanOutcome Outcome,
        OwnedBeer Beer,
        BeerFormat Format,
        bool IsFormatPicked,
        OwnedBeers Collection) : ScanResult;
}
