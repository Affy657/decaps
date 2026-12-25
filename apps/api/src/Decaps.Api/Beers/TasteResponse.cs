using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record TasteResponse(int? Bitter, int? Sweet, int? Sour, int? Fruity, int? Roasted)
{
    public static TasteResponse From(Taste taste) => new(
        taste.Bitter?.Level,
        taste.Sweet?.Level,
        taste.Sour?.Level,
        taste.Fruity?.Level,
        taste.Roasted?.Level);
}
