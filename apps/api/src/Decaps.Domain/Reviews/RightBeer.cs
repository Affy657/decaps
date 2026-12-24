using Decaps.Domain.Beers;

namespace Decaps.Domain.Reviews;

public abstract record RightBeer
{
    private RightBeer()
    {
    }

    public sealed record Known(BeerId Beer) : RightBeer;

    public sealed record Named(BeerName Name) : RightBeer;
}
