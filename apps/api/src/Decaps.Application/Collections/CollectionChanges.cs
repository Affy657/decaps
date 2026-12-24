using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

internal static class CollectionChanges
{
    public static async Task<bool> ChangeAsync(
        this ICollectionStore collections,
        MemberId member,
        BeerId beer,
        Func<CollectedBeer, bool> change,
        CancellationToken cancellationToken)
    {
        while (true)
        {
            var collected = await collections.FindAsync(member, beer, cancellationToken);
            if (collected is null || !change(collected))
            {
                return false;
            }

            if (await collections.TrySaveAsync(collected, cancellationToken))
            {
                return true;
            }
        }
    }
}
