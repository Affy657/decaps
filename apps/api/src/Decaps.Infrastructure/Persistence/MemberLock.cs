using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberLock
{
    public static Task LockAsync(this DecapsDbContext context, MemberId member, CancellationToken cancellationToken) =>
        context.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM members WHERE id = {member.Value} FOR NO KEY UPDATE",
            cancellationToken);
}
