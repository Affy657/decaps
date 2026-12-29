using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

public sealed record OpinionBody(decimal? Rating, bool Liked, TasteBody Taste)
{
    public bool TryRead(out Opinion opinion)
    {
        var isTasteKnown = Taste.TryRead(out var taste);
        opinion = new Opinion(RatingOf(Rating), Liked, taste);
        return isTasteKnown && (Rating is null || opinion.Rating is not null);
    }

    private static Rating? RatingOf(decimal? stars) =>
        stars is { } given && Domain.Beers.Rating.TryCreate(given, out var rating) ? rating : null;
}
