using Decaps.Application.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public sealed class ReadRecap(IReceivedNotificationStore received, ICollectionStore collections)
{
    public async Task<Recap> ExecuteAsync(MemberId member, CancellationToken cancellationToken)
    {
        var shown = await received.ReadAsync(member, cancellationToken);
        var collection = await collections.ReadAsync(member, cancellationToken);
        return new Recap([.. shown.Where(notification => notification.IsNew)], collection.Progress);
    }
}
