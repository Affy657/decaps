using Decaps.Application.Friends;

namespace Decaps.Api.Friends;

public sealed record ScoresResponse(
    int Beers,
    int Formats,
    int Level,
    int Series,
    int Breweries,
    int Countries,
    int Styles,
    int Discoveries)
{
    public static ScoresResponse From(Scores scores) => new(
        scores.Beers,
        scores.Formats,
        scores.Level,
        scores.Series,
        scores.Breweries,
        scores.Countries,
        scores.Styles,
        scores.Discoveries);
}
