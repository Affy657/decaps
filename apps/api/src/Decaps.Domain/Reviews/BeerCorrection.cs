using Decaps.Domain.Beers;

namespace Decaps.Domain.Reviews;

public sealed record BeerCorrection
{
    private BeerCorrection(BeerField field, string value)
    {
        Field = field;
        Value = value;
    }

    public BeerField Field { get; }

    public string Value { get; }

    public static BeerCorrection? TryCreate(BeerField field, string? value) =>
        BeerText.TryCreate(value, out var text) && IsValid(field, text.Value)
            ? new BeerCorrection(field, text.Value)
            : null;

    public Beer ApplyTo(Beer beer) => Field switch
    {
        BeerField.Name => beer with { Name = Value },
        BeerField.Brand => beer with { Brand = Value },
        BeerField.Variant => beer with { Variant = Value },
        BeerField.Style => beer with { Style = Enum.Parse<BeerStyle>(Value, ignoreCase: true) },
        BeerField.Color => beer with { Color = Enum.Parse<BeerColor>(Value, ignoreCase: true) },
        _ => beer with { AlcoholByVolume = AlcoholContent.TryParse(Value, out var alcohol) ? alcohol : null },
    };

    internal static BeerCorrection Known(BeerField field, string value) => new(field, value);

    private static bool IsValid(BeerField field, string value) => field switch
    {
        BeerField.Name => BeerName.TryCreate(value, out _),
        BeerField.Style => IsNameOf<BeerStyle>(value),
        BeerField.Color => IsNameOf<BeerColor>(value),
        BeerField.AlcoholByVolume => AlcoholContent.TryParse(value, out _),
        _ => true,
    };

    private static bool IsNameOf<TEnum>(string value)
        where TEnum : struct, Enum =>
        Enum.GetNames<TEnum>().Contains(value, StringComparer.OrdinalIgnoreCase);
}
