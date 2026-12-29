using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record SeenBeer
{
    private SeenBeer(Beer beer, bool isHidden)
    {
        Id = beer.Id;
        Color = beer.Color;
        Described = isHidden ? null : beer;
    }

    public BeerId Id { get; }

    public BeerColor? Color { get; }

    public Beer? Described { get; }

    public static SeenBeer Of(Beer beer, bool isHidden) => new(beer, isHidden);
}
