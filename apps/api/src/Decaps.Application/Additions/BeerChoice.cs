using Decaps.Domain.Additions;
using Decaps.Domain.Beers;

namespace Decaps.Application.Additions;

public abstract record BeerChoice
{
    private BeerChoice()
    {
    }

    public sealed record Known(BeerId Beer) : BeerChoice;

    public sealed record Named(BeerName Name, BeerLabel Label) : BeerChoice;
}
