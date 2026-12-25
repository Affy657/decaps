using Decaps.Application.Friends;

namespace Decaps.Api.Friends;

public sealed record BeerTotalsResponse(int MemberCount, int RatingCount, decimal? AverageRating, int? LikeCount)
{
    public static BeerTotalsResponse From(BeerTotals totals) => new(
        totals.MemberCount,
        totals.RatingCount,
        totals.AverageRating,
        totals.LikeCount);

    public static BeerTotalsResponse ForVisitors(BeerTotals totals) =>
        From(totals) with { AverageRating = totals.AverageRatingForVisitors };
}
