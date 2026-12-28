using Decaps.Domain.Beers;

namespace Decaps.Application.Collections;

public abstract record CodeReading
{
    private CodeReading()
    {
    }

    public sealed record Refused(ScanResult Answer) : CodeReading;

    public sealed record Known(BeerCode Code, Beer Beer) : CodeReading;
}
