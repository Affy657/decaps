using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record BeerBody(
    string Name,
    string Brand,
    string Variant,
    BeerStyle? Style,
    BeerColor Color,
    decimal? AlcoholByVolume)
{
    private bool HasValidAlcohol =>
        AlcoholByVolume is not { } alcohol || AlcoholContent.IsValid(alcohol);

    public Beer? ToBeer(BeerId id) =>
        BeerText.TryCreate(Name, out var name)
        && BeerText.TryCreate(Brand, out var brand)
        && BeerText.TryCreate(Variant, out var variant)
        && HasValidAlcohol
            ? new Beer
            {
                Id = id,
                Name = name.Value,
                Brand = brand.Value,
                Variant = variant.Value,
                Style = Style,
                Color = Color,
                AlcoholByVolume = AlcoholByVolume,
            }
            : null;
}
