namespace Decaps.Api.Beers;

internal static class OneDecimal
{
    public static bool Fits(decimal value) => decimal.Round(value, 1) == value;
}
