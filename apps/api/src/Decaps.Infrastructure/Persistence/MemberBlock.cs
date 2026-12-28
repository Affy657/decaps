using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberBlock
{
    public static Task<bool> IsBlockedAsync(
        this DecapsDbContext context,
        MemberId member,
        DateTimeOffset now,
        CancellationToken cancellationToken) =>
        context.Members.AnyAsync(
            candidate => candidate.Id == member
                && (candidate.AdditionsBlockedAt != null || candidate.AdditionsBlockedUntil > now),
            cancellationToken);
}
