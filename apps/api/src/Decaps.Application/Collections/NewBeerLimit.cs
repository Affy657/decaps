using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class NewBeerLimit(
    ICollectionStore collections,
    IMemberStore members,
    IAdminList admins,
    TimeProvider time)
{
    public async Task<TimeSpan?> ReadWaitAsync(MemberId member, CancellationToken cancellationToken)
    {
        var wait = await collections.ReadWaitAsync(member, time.GetUtcNow(), cancellationToken);
        return wait > TimeSpan.Zero && await AppliesToAsync(member, cancellationToken) ? wait : null;
    }

    public async Task<bool> AppliesToAsync(MemberId member, CancellationToken cancellationToken) =>
        !admins.Contains((await members.ReadAsync(member, cancellationToken)).EmailHash);
}
