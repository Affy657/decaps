namespace Decaps.Application.Friends;

public sealed record BeerTotals(IReadOnlyList<BeerOpinion> Opinions)
{
    public int MemberCount => Opinions.Count;

    public int RatingCount => Opinions.Count(opinion => opinion.Rating is not null);

    public int LikeCount => Opinions.Count(opinion => opinion.IsLiked);

    public decimal? AverageRating => Friends.AverageRating.Of(Opinions.Select(opinion => opinion.Rating));
}
