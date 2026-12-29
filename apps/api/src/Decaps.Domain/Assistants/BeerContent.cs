using System.Globalization;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Domain.Assistants;

public sealed record BeerContent(Beer Beer, BeerInfo Info, bool IsUsed) : EntryContent
{
    private const string OneDecimal = "0.#";

    public override UndoAnswer? KeptBecause =>
        IsUsed || Beer.MainPhoto is not null ? UndoAnswer.BeerInUse : null;

    public override string? Read(CatalogField field) => field switch
    {
        CatalogField.Name => Beer.Name,
        CatalogField.Brand => Beer.Brand,
        CatalogField.Variant => Beer.Variant,
        CatalogField.Style => Beer.Style?.ToString(),
        CatalogField.Color => Beer.Color?.ToString(),
        CatalogField.AlcoholByVolume => Beer.AlcoholByVolume?.ToString(OneDecimal, CultureInfo.InvariantCulture),
        CatalogField.Brewery => Info.BreweryId?.Value.ToString(),
        CatalogField.Story => Write(Info.Story),
        _ => null,
    };

    public override EntryContent? Fill(CatalogField field, string value) => field switch
    {
        CatalogField.Brand when BeerText.TryCreate(value, out var brand) =>
            this with { Beer = Beer with { Brand = brand.Value } },
        CatalogField.Variant when BeerText.TryCreate(value, out var variant) =>
            this with { Beer = Beer with { Variant = variant.Value } },
        CatalogField.Style => FillStyle(value),
        CatalogField.Color => FillColor(value),
        CatalogField.AlcoholByVolume when AlcoholContent.TryParse(value, out var alcohol) =>
            this with { Beer = Beer with { AlcoholByVolume = alcohol } },
        CatalogField.Brewery => FillBrewery(value),
        CatalogField.Story => FillStory(value),
        _ => null,
    };

    public override EntryContent Empty(CatalogField field) => field switch
    {
        CatalogField.Brand => this with { Beer = Beer with { Brand = null } },
        CatalogField.Variant => this with { Beer = Beer with { Variant = null } },
        CatalogField.Style => this with { Beer = Beer with { Style = null } },
        CatalogField.Color => this with { Beer = Beer with { Color = null } },
        CatalogField.AlcoholByVolume => this with { Beer = Beer with { AlcoholByVolume = null } },
        CatalogField.Brewery => this with { Info = Info with { BreweryId = null } },
        _ => this with { Info = Info with { Story = null } },
    };

    private BeerContent? FillStyle(string value) =>
        Named<BeerStyle>(value) is { } style ? this with { Beer = Beer with { Style = style } } : null;

    private BeerContent? FillColor(string value) =>
        Named<BeerColor>(value) is { } color ? this with { Beer = Beer with { Color = color } } : null;

    private BeerContent? FillBrewery(string value) =>
        Guid.TryParse(value, out var brewery) ? this with { Info = Info with { BreweryId = new BreweryId(brewery) } } : null;

    private BeerContent? FillStory(string value) =>
        ReadStory(value) is { } story ? this with { Info = Info with { Story = story } } : null;

    private static TEnum? Named<TEnum>(string value)
        where TEnum : struct, Enum =>
        Enum.GetNames<TEnum>().Contains(value, StringComparer.OrdinalIgnoreCase)
            ? Enum.Parse<TEnum>(value, ignoreCase: true)
            : null;
}
