using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class GiveOpinion(ICollectionStore collections)
{
    public Task<bool> RateAsync(MemberId member, BeerId beer, Rating? rating, CancellationToken cancellationToken) =>
        ChangeAsync(member, beer, collected => collected.Rate(rating), cancellationToken);

    public Task<bool> LikeAsync(MemberId member, BeerId beer, bool isLiked, CancellationToken cancellationToken) =>
        ChangeAsync(member, beer, collected => collected.Like(isLiked), cancellationToken);

    private async Task<bool> ChangeAsync(
        MemberId member,
        BeerId beer,
        Action<CollectedBeer> change,
        CancellationToken cancellationToken)
    {
        var collected = await collections.FindAsync(member, beer, cancellationToken);
        if (collected is null)
        {
            return false;
        }

        change(collected);
        return await collections.TrySaveAsync(collected, cancellationToken);
    }
}
