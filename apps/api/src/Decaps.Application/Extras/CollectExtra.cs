using Decaps.Domain.Extras;
using Decaps.Domain.Members;

namespace Decaps.Application.Extras;

public sealed class CollectExtra(IExtraStore extras, TimeProvider time)
{
    public async Task<IReadOnlyList<OwnedExtra>?> ExecuteAsync(
        MemberId member,
        ExtraId extra,
        ExtraOpinion opinion,
        CancellationToken cancellationToken)
    {
        if (!await extras.HasAsync(extra, cancellationToken))
        {
            return null;
        }

        await extras.SaveAsync(CollectedExtra.Add(member, extra, opinion, time.GetUtcNow()), cancellationToken);
        return await extras.ReadOwnedAsync(member, cancellationToken);
    }
}
