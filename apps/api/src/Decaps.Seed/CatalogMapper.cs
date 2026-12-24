using System.Collections.Frozen;
using Decaps.Domain.Beers;

namespace Decaps.Seed;

internal static class CatalogMapper
{
    private static readonly FrozenDictionary<string, BeerStyle?> Styles = new Dictionary<string, BeerStyle?>
    {
        ["Lager"] = BeerStyle.Lager,
        ["Pils"] = BeerStyle.Lager,
        ["Pale Ale"] = BeerStyle.PaleAle,
        ["IPA"] = BeerStyle.Ipa,
        ["Abbaye"] = BeerStyle.Abbey,
        ["Trappiste"] = BeerStyle.Trappist,
        ["Triple"] = BeerStyle.Tripel,
        ["Garde"] = BeerStyle.Farmhouse,
        ["Saison"] = BeerStyle.Farmhouse,
        ["Stout"] = BeerStyle.Stout,
        ["Lambic"] = BeerStyle.Sour,
        ["Sour"] = BeerStyle.Sour,
        ["Fruitée"] = BeerStyle.Fruit,
        ["Aromatisée"] = BeerStyle.Fruit,
        ["Radler"] = BeerStyle.Radler,
        ["Blonde"] = null,
        ["Blanche"] = null,
        ["Ambrée"] = null,
        ["Rouge"] = null,
        ["Brune"] = null,
        ["Forte"] = null,
        ["Belge forte"] = null,
        ["Sans alcool"] = null,
        ["Saisonnière"] = null,
    }.ToFrozenDictionary(StringComparer.Ordinal);

    public static Beer ToBeer(CatalogBeer beer) => new()
    {
        Id = CatalogIdentifier.Of(beer.Id),
        Name = beer.Name,
        Brand = beer.Brand,
        Variant = beer.Variant,
        Style = ToStyle(beer.Style),
        Color = ToColor(beer.Color),
        AlcoholByVolume = beer.AlcoholByVolume,
        DefaultContainer = ToContainer(beer.Container),
        LabelColor = beer.LabelColor,
        CapColor = beer.CapColor,
    };

    public static BeerCode ToBeerCode(CatalogCode code) => new()
    {
        Gtin = Gtin.TryCreate(code.Gtin, out var gtin) ? gtin : throw new InvalidDataException($"Invalid GTIN: {code.Gtin}"),
        BeerId = CatalogIdentifier.Of(code.BeerId),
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

    private static BeerStyle? ToStyle(string style) =>
        Styles.TryGetValue(style, out var known) ? known : throw new InvalidDataException($"Unknown beer style: {style}");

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
