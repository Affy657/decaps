using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record MemberProfile(
    Member Member,
    bool IsFollowed,
    IReadOnlyList<FavoriteBeer> Favorites,
    CollectionStatistics Statistics,
    IReadOnlyList<Rating?> Ratings,
    int CommonBeerCount,
    int ExtraCount)
{
    public decimal? AverageRating => Friends.AverageRating.Of(Ratings);
}
