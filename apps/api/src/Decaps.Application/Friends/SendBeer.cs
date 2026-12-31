using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Friends;

public sealed class SendBeer(
    ISentBeerStore sentBeers,
    IMemberStore members,
    DeliverNotification deliverNotification,
    TimeProvider time)
{
    public const int DailyLimit = 20;

    private static readonly TimeSpan Day = TimeSpan.FromDays(1);

    public async Task<SendResult> ExecuteAsync(
        MemberId sender,
        BeerId beer,
        IReadOnlyCollection<string> recipients,
        SentWord word,
        CancellationToken cancellationToken)
    {
        if (await sentBeers.ReadBeerToSendAsync(sender, beer, cancellationToken) is not { } toSend)
        {
            return SendResult.NotOwned;
        }

        var names = recipients.ToHashSet(StringComparer.Ordinal);
        var chosen = toSend.Recipients.Where(recipient => names.Contains(recipient.Member.Username.Value)).ToList();
        if (chosen.Count != names.Count || chosen.Exists(recipient => recipient is { HasBeer: true, IsSent: false }))
        {
            return SendResult.RecipientUnavailable;
        }

        var now = time.GetUtcNow();
        var sent = await sentBeers.AddUnlessTooManyAsync(
            sender,
            chosen.ConvertAll(recipient => SentBeer.Send(sender, recipient.Id, beer, word, now)),
            new SendingLimit(DailyLimit, now - Day),
            cancellationToken);
        if (sent is null)
        {
            return SendResult.TooMany;
        }

        await TellAsync(sender, sent, beer, toSend.IsChecked ? toSend.Beer.Name : null);
        return SendResult.Sent;
    }

    private async Task TellAsync(MemberId sender, IReadOnlyList<SentBeer> sent, BeerId beer, string? checkedName)
    {
        if (sent.Count > 0)
        {
            var from = await members.ReadAsync(sender, CancellationToken.None);
            await deliverNotification.ExecuteAsync(
                [.. sent.Select(added => added.RecipientId)],
                new Notification.BeerReceived(NotificationSender.Of(from), beer, checkedName),
                CancellationToken.None);
        }
    }
}
