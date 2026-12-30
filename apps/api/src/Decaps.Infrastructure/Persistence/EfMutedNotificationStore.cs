using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfMutedNotificationStore(DecapsDbContext context) : IMutedNotificationStore
{
    public async Task<IReadOnlyCollection<NotificationKind>> ReadAsync(
        MemberId member,
        CancellationToken cancellationToken) =>
        await context.MutedNotifications.AsNoTracking()
            .SingleOrDefaultAsync(muted => muted.MemberId == member, cancellationToken) is { } known
            ? known.Kinds
            : [];

    public Task ReplaceAsync(MutedNotifications muted, CancellationToken cancellationToken)
    {
        var kinds = muted.Kinds.Select(kind => kind.ToString()).ToArray();
        return context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO muted_notifications (member_id, kinds)
            VALUES ({muted.MemberId.Value}, {kinds})
            ON CONFLICT (member_id) DO UPDATE SET kinds = excluded.kinds
            """,
            cancellationToken);
    }
}
