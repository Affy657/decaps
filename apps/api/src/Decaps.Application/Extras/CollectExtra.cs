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
        var collected = CollectedExtra.Add(member, extra, opinion, time.GetUtcNow());
        return await extras.SaveAsync(collected, cancellationToken)
            ? await extras.ReadOwnedAsync(member, cancellationToken)
            : null;
    }
}
