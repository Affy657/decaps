using Decaps.Application.Notifications;
using Decaps.Domain.Notifications;

namespace Decaps.UnitTests;

internal sealed class InMemorySentNotifications : ISentNotificationStore
{
    private readonly List<SentNotification> _kept = [];

    public Task<bool> TryKeepAsync(SentNotification sent, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var isToldAlready = _kept.Exists(earlier =>
            (earlier.RecipientId, earlier.SenderId, earlier.Subject) == (sent.RecipientId, sent.SenderId, sent.Subject)
            && earlier.SentAt > sent.SentAt - SentNotification.Memory);
        if (!isToldAlready)
        {
            _kept.Add(sent);
        }

        return Task.FromResult(!isToldAlready);
    }
}
