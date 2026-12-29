using Decaps.Domain.Beers;
using Decaps.Domain.Extras;

namespace Decaps.Api.Extras;

public sealed record ExtraBody(decimal? Rating, bool Liked)
{
    public bool TryRead(out ExtraOpinion opinion)
    {
        opinion = new ExtraOpinion(Rating: null, Liked);
        if (Rating is not { } stars)
        {
            return true;
        }

        var isValid = Domain.Beers.Rating.TryCreate(stars, out var rating);
        opinion = opinion with { Rating = rating };
        return isValid;
    }
}
