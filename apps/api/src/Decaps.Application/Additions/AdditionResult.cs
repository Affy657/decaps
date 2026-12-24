using Decaps.Application.Collections;

namespace Decaps.Application.Additions;

public abstract record AdditionResult
{
    private AdditionResult()
    {
    }

    public sealed record Scanned(ScanResult Scan) : AdditionResult;

    public sealed record UnknownBeer : AdditionResult;

    public sealed record Blocked : AdditionResult;

    public sealed record TooManyAdditions : AdditionResult;
}
