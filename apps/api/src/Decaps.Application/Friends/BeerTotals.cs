namespace Decaps.Application.Friends;

public sealed record BeerTotals(IReadOnlyList<BeerOpinion> Opinions)
{
    private const int EnoughMembersToBlendIn = 3;

    public int MemberCount => Opinions.Count;

    public int RatingCount => Opinions.Count(opinion => opinion.Rating is not null);

    public int? LikeCount =>
        MemberCount >= EnoughMembersToBlendIn ? Opinions.Count(opinion => opinion.IsLiked) : null;

    public decimal? AverageRatingForVisitors =>
        RatingCount >= EnoughMembersToBlendIn ? AverageRating : null;

    public decimal? AverageRating => Friends.AverageRating.Of(Opinions.Select(opinion => opinion.Rating));
}
