using Decaps.Domain.Beers;

namespace Decaps.Seed;

internal static class CatalogMapper
{
    public static Beer ToBeer(CatalogBeer beer) => new()
    {
        Id = CatalogIdentifier.Of(beer.Id),
        Name = beer.Name,
        Brand = beer.Brand,
        Variant = beer.Variant,
        Style = beer.Style,
        Color = beer.Color,
        AlcoholByVolume = beer.AlcoholByVolume,
    };

    public static BeerCode ToBeerCode(CatalogCode code)
    {
        if (!Gtin.TryCreate(code.Gtin, out var gtin))
        {
            throw new InvalidDataException($"Invalid GTIN: {code.Gtin}");
        }

        var beer = code.Beer is null ? (BeerId?)null : CatalogIdentifier.Of(code.Beer);
        if (code.Pack)
        {
            return code is { Format: null, VolumeCentiliters: null }
                ? BeerCode.OfPack(gtin, beer)
                : throw new InvalidDataException($"A pack has no format: {gtin}");
        }

        return beer is null
            ? throw new InvalidDataException($"Code without a beer: {gtin}")
            : BeerCode.Of(gtin, beer.Value, code.Format, code.VolumeCentiliters);
    }
}
