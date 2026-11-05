using Decaps.Domain.Beers;

namespace Decaps.Seed;

internal static class CatalogMapper
{
    public static Beer ToBeer(CatalogBeer beer) => new()
    {
        Id = beer.Id,
        Name = beer.Name,
        Brand = beer.Brand,
        Variant = beer.Variant,
        Style = beer.Style,
        Color = ToColor(beer.Color),
        AlcoholByVolume = beer.AlcoholByVolume,
        DefaultContainer = ToContainer(beer.Container),
        LabelColor = beer.LabelColor,
        CapColor = beer.CapColor,
    };

    public static BeerCode ToBeerCode(CatalogCode code) => new()
    {
        Gtin = Gtin.TryCreate(code.Gtin, out var gtin) ? gtin : throw new InvalidDataException($"Invalid GTIN: {code.Gtin}"),
        BeerId = code.BeerId,
        VolumeCentiliters = code.VolumeCentiliters,
        Container = code.Container is null ? null : ToContainer(code.Container),
    };

    private static BeerColor ToColor(string color) => color switch
    {
        "blonde" => BeerColor.Blonde,
        "blanche" => BeerColor.White,
        "ambree" => BeerColor.Amber,
        "rouge" => BeerColor.Red,
        "brune" => BeerColor.Brown,
        "noire" => BeerColor.Black,
        _ => throw new InvalidDataException($"Unknown beer color: {color}"),
    };

    private static BeerContainer ToContainer(string container) => container switch
    {
        "can33" => BeerContainer.Can33,
        "can50" => BeerContainer.Can50,
        "stubby" => BeerContainer.Bottle25,
        "longneck" => BeerContainer.Bottle33,
        "abbaye" => BeerContainer.Bottle75,
        _ => throw new InvalidDataException($"Unknown container: {container}"),
    };
}
