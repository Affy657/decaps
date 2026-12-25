using System.Globalization;
using Decaps.Application.Friends;

namespace Decaps.Api.Friends;

public static class BeerPreview
{
    public static LinkPreview For(PublicBeer shown, Uri app) => new(
        "website",
        shown.Beer.Name,
        Describe(shown.Totals),
        new Uri(app, $"/beers/{shown.Beer.Id.Value}"));

    private static string Describe(BeerTotals totals) => totals switch
    {
        { AverageRatingForVisitors: { } average } =>
            $"{InFrench(average)} sur 5, d'après {totals.RatingCount} notes. Et toi ?",
        { MemberCount: < 2 } => "Scanne-la pour l'ajouter à ta collection.",
        _ => $"{totals.MemberCount} membres l'ont dans leur collection. Et toi ?",
    };

    private static string InFrench(decimal average) =>
        average.ToString("0.#", CultureInfo.InvariantCulture).Replace('.', ',');
}
