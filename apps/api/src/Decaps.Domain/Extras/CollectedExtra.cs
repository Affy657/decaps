using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Extras;

public sealed record CollectedExtra
{
    private CollectedExtra()
    {
    }

    public MemberId MemberId { get; private init; }

    public ExtraId ExtraId { get; private init; }

    public DateTimeOffset AddedAt { get; private init; }

    public Rating? Rating { get; private init; }

    public bool IsLiked { get; private init; }

    public static CollectedExtra Add(MemberId member, ExtraId extra, ExtraOpinion opinion, DateTimeOffset at) =>
        new() { MemberId = member, ExtraId = extra, AddedAt = at, Rating = opinion.Rating, IsLiked = opinion.IsLiked };
}
