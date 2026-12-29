using System.Text.RegularExpressions;

namespace Decaps.Domain.Beers;

public static partial class AlcoholFree
{
    private const string French = @"\b(?:sans[ -]alcool|z[ée]ro[ -]alcool|d[ée]salcoolis[ée]e?s?)\b";

    private const string Foreign =
        @"\b(?:(?:alcohol|alkohol)[ -]?(?:free|frei(?:e[rsmn]?)?)|alcoholvrije?|non[ -]?alcoholic|sin[ -]alcohol)\b";

    private const string Zero = @"(?<![\d.,])0(?:[.,]0+(?!\d)\s?[%°]?|\s?[%°])";

    public static bool IsSaidBy(string words) => Claim().IsMatch(words);

    public static string Unsaid(string name)
    {
        var rest = string.Join(' ', Claim().Replace(name, " ").Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        return rest.Length == 0 ? name : rest;
    }

    [GeneratedRegex(
        $"{French}|{Foreign}|{Zero}",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex Claim();
}
