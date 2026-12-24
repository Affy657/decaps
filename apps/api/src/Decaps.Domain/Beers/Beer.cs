using Decaps.Domain.Photos;

namespace Decaps.Domain.Beers;

public sealed record Beer
{
    public required BeerId Id { get; init; }

    public required string Name { get; init; }

    public string? Brand { get; init; }

    public string? Variant { get; init; }

    public BeerStyle? Style { get; init; }

    public BeerColor? Color { get; init; }

    public decimal? AlcoholByVolume { get; init; }

    public PhotoName? Photo { get; init; }

    public static Beer? Describe(
        BeerId id,
        string? name,
        string? brand,
        string? variant,
        BeerStyle? style,
        BeerColor color,
        decimal? alcoholByVolume) =>
        BeerText.TryCreate(name, out var validName)
        && BeerText.TryCreate(brand, out var validBrand)
        && BeerText.TryCreate(variant, out var validVariant)
        && (alcoholByVolume is not { } alcohol || AlcoholContent.IsValid(alcohol))
            ? new Beer
            {
                Id = id,
                Name = validName.Value,
                Brand = validBrand.Value,
                Variant = validVariant.Value,
                Style = style,
                Color = color,
                AlcoholByVolume = alcoholByVolume,
            }
            : null;
}
