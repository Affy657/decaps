using Decaps.Domain.Beers;

namespace Decaps.Application.Assistants;

public sealed record CanFacts(
    BeerText? Name = null,
    BeerText? Brand = null,
    BeerText? Variant = null,
    decimal? AlcoholByVolume = null,
    BeerFormat? Format = null)
{
    public bool DescribeTheBeer => this with { Format = null } != new CanFacts();

    public Beer Correct(Beer beer) => beer with
    {
        Name = Name?.Value ?? beer.Name,
        Brand = Brand?.Value ?? beer.Brand,
        Variant = Variant?.Value ?? beer.Variant,
        AlcoholByVolume = AlcoholByVolume ?? beer.AlcoholByVolume,
    };
}
