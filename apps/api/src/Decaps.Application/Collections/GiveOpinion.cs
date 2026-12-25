using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class GiveOpinion(ICollectionStore collections)
{
    public Task<bool> RateAsync(MemberId member, BeerId beer, Rating? rating, CancellationToken cancellationToken) =>
        ChangeOwnedAsync(member, beer, owned => owned.Rate(rating), cancellationToken);

    public Task<bool> LikeAsync(MemberId member, BeerId beer, bool isLiked, CancellationToken cancellationToken) =>
        ChangeOwnedAsync(member, beer, owned => owned.Like(isLiked), cancellationToken);

    public Task<bool> DescribeAsync(MemberId member, BeerId beer, Taste taste, CancellationToken cancellationToken) =>
        ChangeOwnedAsync(member, beer, owned => owned.Describe(taste), cancellationToken);

    private Task<bool> ChangeOwnedAsync(
        MemberId member,
        BeerId beer,
        Action<CollectedBeer> change,
        CancellationToken cancellationToken) =>
        collections.ChangeAsync(
            member,
            beer,
            collected =>
            {
                if (collected.IsOwned)
                {
                    change(collected);
                }

                return collected.IsOwned;
            },
            cancellationToken);
}
