using Decaps.Application.Beers;

namespace Decaps.Api.Beers;

public sealed record TasteProfileResponse(
    int Members,
    decimal? Bitter,
    decimal? Sweet,
    decimal? Sour,
    decimal? Fruity,
    decimal? Roasted)
{
    public static TasteProfileResponse? From(TasteProfile? profile) => profile is null
        ? null
        : new TasteProfileResponse(
            profile.Members,
            profile.Bitter,
            profile.Sweet,
            profile.Sour,
            profile.Fruity,
            profile.Roasted);
}
