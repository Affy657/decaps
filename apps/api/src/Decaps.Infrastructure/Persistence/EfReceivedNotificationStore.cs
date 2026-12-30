using Decaps.Application.Beers;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Domain.Photos;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfReceivedNotificationStore(DecapsDbContext context) : IReceivedNotificationStore
{
    private const int LatestShown = 100;

    public async Task KeepAsync(
        IReadOnlyCollection<ReceivedNotification> received,
        CancellationToken cancellationToken)
    {
        foreach (var notification in received)
        {
            await KeepUnlessGoneAsync(notification, cancellationToken);
        }
    }

    public async Task<IReadOnlyList<ShownNotification>> ReadAsync(
        MemberId recipient,
        CancellationToken cancellationToken)
    {
        var shown = await (
            from received in LatestFor(recipient)
            join known in context.Members on received.SenderId equals (MemberId?)known.Id into senders
            from sender in senders.DefaultIfEmpty()
            join described in context.Beers on received.BeerId equals (BeerId?)described.Id into beers
            from beer in beers.DefaultIfEmpty()
            orderby received.ReceivedAt descending, received.Id descending
            select new
            {
                received.Id,
                received.Kind,
                received.ReceivedAt,
                IsNew = EF.Property<DateTimeOffset?>(received, ReceivedNotificationConfiguration.SeenAt) == null,
                Sender = sender,
                Photo = sender == null || sender.Photo == null ? null : (PhotoName?)sender.Photo.Name,
                Beer = beer,
                IsToFind = beer != null && context.BeersToFind().Any(toFind => toFind.Id == beer.Id),
                IsHidden = beer != null && context.BeersHiddenFrom(recipient).Any(hidden => hidden.Id == beer.Id),
                Format = context.CollectedBeers
                    .Where(collected => beer != null && collected.BeerId == beer.Id)
                    .SelectMany(
                        collected => collected.Formats,
                        (collected, format) => new { collected.MemberId, format.Format, format.AddedAt, format.RemovedAt })
                    .Where(format => format.RemovedAt == null)
                    .OrderByDescending(format => format.MemberId == recipient)
                    .ThenByDescending(format => format.MemberId == received.SenderId)
                    .ThenBy(format => format.AddedAt)
                    .Select(format => (BeerFormat?)format.Format)
                    .FirstOrDefault(),
            })
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        var tiers = await context.ReadTiersAsync(
            shown.Select(received => received.Sender).OfType<Member>().Select(sender => sender.Id),
            cancellationToken);
        return shown.ConvertAll(received => new ShownNotification(
            received.Id,
            received.Kind,
            received.Sender is { } sender
                ? new NotifyingMember(sender.Username, sender.BadgeColor, tiers[sender.Id], received.Photo)
                : null,
            received.Beer is { } beer
                ? new NotifiedBeer(SeenBeer.Of(beer, received.IsHidden), received.IsToFind, received.Format)
                : null,
            received.ReceivedAt,
            received.IsNew));
    }

    public Task<int> CountNewAsync(MemberId recipient, CancellationToken cancellationToken) =>
        New(LatestFor(recipient)).CountAsync(cancellationToken);

    public Task SeeAsync(
        MemberId recipient,
        DateTimeOffset until,
        DateTimeOffset at,
        CancellationToken cancellationToken) =>
        New(context.ReceivedNotifications)
            .Where(received => received.RecipientId == recipient && received.ReceivedAt <= until)
            .ExecuteUpdateAsync(
                change => change.SetProperty(
                    received => EF.Property<DateTimeOffset?>(received, ReceivedNotificationConfiguration.SeenAt),
                    at),
                cancellationToken);

    private async Task KeepUnlessGoneAsync(ReceivedNotification notification, CancellationToken cancellationToken)
    {
        context.Add(notification);
        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException failure) when (failure.LeadsToNothing())
        {
            context.ChangeTracker.Clear();
        }
    }

    private static IQueryable<ReceivedNotification> New(IQueryable<ReceivedNotification> received) =>
        received.Where(candidate =>
            EF.Property<DateTimeOffset?>(candidate, ReceivedNotificationConfiguration.SeenAt) == null);

    private IQueryable<ReceivedNotification> LatestFor(MemberId recipient) =>
        context.ReceivedNotifications
            .Where(received => received.RecipientId == recipient)
            .Where(received => received.SenderId == null
                || context.ShownMembersFor(recipient).Any(sender => sender.Id == received.SenderId))
            .Where(received => received.Kind != NotificationKind.NewFollower
                || context.Follows.Any(follow =>
                    follow.FollowerId == received.SenderId && follow.FollowedId == recipient))
            .Where(received => received.Kind != NotificationKind.BeerReceived
                || context.Follows.Any(follow =>
                    follow.FollowerId == recipient && follow.FollowedId == received.SenderId))
            .OrderByDescending(received => received.ReceivedAt)
            .ThenByDescending(received => received.Id)
            .Take(LatestShown);
}
