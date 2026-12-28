using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class ReadSentBeers(ISentBeerStore sentBeers, TimeProvider time)
{
    private static readonly TimeSpan Freshness = TimeSpan.FromDays(7);

    public Task<SentBeers> ExecuteAsync(MemberId member, CancellationToken cancellationToken) =>
        sentBeers.ReadAsync(member, time.GetUtcNow() - Freshness, cancellationToken);
}
