using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

internal static class CollectionChanges
{
    public static Task<bool> ChangeAsync(
        this ICollectionStore collections,
        MemberId member,
        BeerId beer,
        Func<CollectedBeer, bool> change,
        CancellationToken cancellationToken) =>
        Attempts.UntilAnsweredAsync<bool>(async () =>
        {
            var collected = await collections.FindAsync(member, beer, cancellationToken);
            if (collected is null || !change(collected))
            {
                return false;
            }

            return await collections.TrySaveAsync(collected, cancellationToken) ? true : null;
        });
}
