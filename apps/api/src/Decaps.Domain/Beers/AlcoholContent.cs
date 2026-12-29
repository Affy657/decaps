using System.Globalization;

namespace Decaps.Domain.Beers;

public static class AlcoholContent
{
    private const decimal Strongest = 100;
    private const decimal AlcoholFreeAtMost = 1.2m;

    public static bool IsValid(decimal percentage) => percentage is >= 0 and <= Strongest && OneDecimal.Fits(percentage);

    public static bool IsAlcoholFree(decimal percentage) => percentage <= AlcoholFreeAtMost;

    public static bool TryParse(string candidate, out decimal percentage) =>
        decimal.TryParse(candidate, NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out percentage)
        && IsValid(percentage);
}
