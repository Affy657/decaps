using Decaps.Application.Friends;

namespace Decaps.Api.Friends;

public sealed record BeerTotalsResponse(int MemberCount, int RatingCount, decimal? AverageRating, int LikeCount)
{
    public static BeerTotalsResponse From(BeerTotals totals) => new(
        totals.MemberCount,
        totals.RatingCount,
        totals.AverageRating,
        totals.LikeCount);
}
