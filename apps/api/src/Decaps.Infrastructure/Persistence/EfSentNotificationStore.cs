using Decaps.Application.Notifications;
using Decaps.Domain.Notifications;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSentNotificationStore(DecapsDbContext context) : ISentNotificationStore
{
    public async Task<bool> TryKeepAsync(SentNotification sent, CancellationToken cancellationToken) =>
        await context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO sent_notifications (recipient_id, sender_id, subject, sent_at)
            VALUES ({sent.RecipientId.Value}, {sent.SenderId.Value}, {sent.Subject}, {sent.SentAt})
            ON CONFLICT (recipient_id, sender_id, subject) DO UPDATE SET sent_at = excluded.sent_at
            WHERE sent_notifications.sent_at <= {sent.SentAt - SentNotification.Memory}
            """,
            cancellationToken) > 0;
}
