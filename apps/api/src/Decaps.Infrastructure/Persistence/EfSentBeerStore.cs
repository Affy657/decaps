using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSentBeerStore(DecapsDbContext context) : ISentBeerStore
{
    private const int CardLimit = 20;

    private IQueryable<CollectedBeer> Collected =>
        context.CollectedBeers.AsNoTracking().Where(collected => collected.Formats.Any(format => format.RemovedAt == null));

    public async Task<BeerToSend?> ReadBeerToSendAsync(
        MemberId sender,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        var owned = await context.Beers.AsNoTracking().SingleOrDefaultAsync(
            known => known.Id == beer
                && Collected.Any(collected => collected.MemberId == sender && collected.BeerId == beer),
            cancellationToken);
        if (owned is null)
        {
            return null;
        }

        var followers = await context.ShownMembersFor(sender)
            .Where(member => context.Follows.Any(follow =>
                follow.FollowerId == member.Id && follow.FollowedId == sender))
            .OrderByDescending(member => context.Follows.Any(follow =>
                follow.FollowerId == sender && follow.FollowedId == member.Id))
            .ThenBy(member => EF.Property<string>(member, MemberConfiguration.UsernameKey))
            .Select(member => new Recipient(
                member.Id,
                member.Username,
                member.BadgeColor,
                null,
                member.Photo == null ? null : member.Photo.Name,
                Collected.Any(collected => collected.MemberId == member.Id && collected.BeerId == beer),
                context.SentBeers.Any(sent =>
                    sent.SenderId == sender && sent.RecipientId == member.Id && sent.BeerId == beer)))
            .ToListAsync(cancellationToken);
        var tiers = await ReadTiersAsync(followers.Select(follower => follower.Id), cancellationToken);
        return new BeerToSend(
            owned,
            await context.CheckedBeers().AnyAsync(known => known.Id == beer, cancellationToken),
            followers.ConvertAll(follower => follower with { Tier = tiers[follower.Id] }));
    }

    public Task<IReadOnlyList<SentBeer>?> AddUnlessTooManyAsync(
        MemberId sender,
        IReadOnlyList<SentBeer> sent,
        SendingLimit limit,
        CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync<IReadOnlyList<SentBeer>?>(
            async cancelled =>
            {
                context.ChangeTracker.Clear();
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                await context.LockAsync(sender, cancelled);
                var known = context.SentBeers.AsNoTracking().Where(other => other.SenderId == sender);
                var beers = sent.Select(added => added.BeerId).ToHashSet();
                var already = await known
                    .Where(other => beers.Contains(other.BeerId))
                    .Select(other => new { other.RecipientId, other.BeerId })
                    .ToHashSetAsync(cancelled);
                var kept = sent.Where(added => !already.Contains(new { added.RecipientId, added.BeerId })).ToList();
                if (kept.Count + await known.CountAsync(other => other.SentAt > limit.Since, cancelled) > limit.Count)
                {
                    return kept is [] ? kept : null;
                }

                context.AddRange(kept);
                await context.SaveChangesAsync(cancelled);
                await transaction.CommitAsync(cancelled);
                return kept;
            },
            cancellationToken);

    public async Task<IReadOnlyList<MemberId>> TasteAsync(
        MemberId recipient,
        BeerId beer,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        var waiting = await SentTo(recipient)
            .Where(sent => sent.BeerId == beer && sent.TastedAt == null)
            .Select(sent => sent.SenderId)
            .ToListAsync(cancellationToken);
        var told = new List<MemberId>();
        foreach (var sender in waiting)
        {
            var marked = await SentTo(recipient)
                .Where(sent => sent.SenderId == sender && sent.BeerId == beer && sent.TastedAt == null)
                .ExecuteUpdateAsync(change => change.SetProperty(sent => sent.TastedAt, at), cancellationToken);
            if (marked == 1)
            {
                told.Add(sender);
            }
        }

        return told;
    }

    public async Task<IReadOnlyList<SentBy>> ReadSendersAsync(
        MemberId recipient,
        BeerId beer,
        CancellationToken cancellationToken) =>
        [.. (await ReadReceivedAsync(recipient, SentTo(recipient).Where(sent => sent.BeerId == beer), cancellationToken))
            .Select(received => received.SentBy)];

    public async Task<SentBeers> ReadAsync(
        MemberId member,
        DateTimeOffset since,
        CancellationToken cancellationToken)
    {
        var waiting = SentTo(member).Where(sent => sent.SentAt > since
            && sent.TastedAt == null
            && !Collected.Any(collected => collected.MemberId == member && collected.BeerId == sent.BeerId));
        return new SentBeers(
            await ReadReceivedAsync(member, waiting, cancellationToken),
            await ReadTastedAsync(member, since, cancellationToken));
    }

    private IQueryable<SentBeer> SentTo(MemberId recipient) =>
        context.SentBeers.Where(sent => sent.RecipientId == recipient
            && context.Follows.Any(follow => follow.FollowerId == recipient && follow.FollowedId == sent.SenderId));

    private async Task<IReadOnlyList<ReceivedBeer>> ReadReceivedAsync(
        MemberId reader,
        IQueryable<SentBeer> sentBeers,
        CancellationToken cancellationToken)
    {
        var received = await (
            from sent in sentBeers
            join sender in context.ShownMembersFor(reader) on sent.SenderId equals sender.Id
            join beer in context.Beers on sent.BeerId equals beer.Id
            join collected in Collected
                on new { MemberId = sent.SenderId, sent.BeerId } equals new { collected.MemberId, collected.BeerId }
            orderby sent.SentAt descending, sent.SenderId
            select new
            {
                sender.Id,
                Shown = new ReceivedBeer(
                    new SentBy(
                        sender.Username,
                        sender.BadgeColor,
                        null,
                        sender.Photo == null ? null : sender.Photo.Name,
                        sent.Word,
                        collected.Rating),
                    SeenBeer.Of(beer, context.BeersHiddenFrom(reader).Any(hidden => hidden.Id == beer.Id)),
                    collected.Formats
                        .Where(format => format.RemovedAt == null)
                        .OrderBy(format => format.AddedAt)
                        .Select(format => format.Format)
                        .First()),
            })
            .Take(CardLimit)
            .ToListAsync(cancellationToken);
        var tiers = await ReadTiersAsync(received.Select(card => card.Id), cancellationToken);
        return received.ConvertAll(card => card.Shown with { SentBy = card.Shown.SentBy with { Tier = tiers[card.Id] } });
    }

    private async Task<IReadOnlyList<TastedBeer>> ReadTastedAsync(
        MemberId member,
        DateTimeOffset since,
        CancellationToken cancellationToken)
    {
        var tasted = await (
            from sent in context.SentBeers
            where sent.SenderId == member && sent.TastedAt > since
            join friend in context.ShownMembersFor(member) on sent.RecipientId equals friend.Id
            join beer in context.Beers on sent.BeerId equals beer.Id
            join collected in Collected
                on new { MemberId = sent.RecipientId, sent.BeerId } equals new { collected.MemberId, collected.BeerId }
            orderby sent.TastedAt descending, sent.RecipientId
            select new
            {
                friend.Id,
                Shown = new TastedBeer(
                    friend.Username,
                    friend.BadgeColor,
                    null,
                    friend.Photo == null ? null : friend.Photo.Name,
                    SeenBeer.Of(beer, context.BeersHiddenFrom(member).Any(hidden => hidden.Id == beer.Id)),
                    collected.Formats
                        .Where(format => format.RemovedAt == null)
                        .OrderBy(format => format.AddedAt)
                        .Select(format => format.Format)
                        .First(),
                    collected.Rating,
                    Collected
                        .Where(own => own.MemberId == member && own.BeerId == sent.BeerId)
                        .Select(own => own.Rating)
                        .SingleOrDefault()),
            })
            .Take(CardLimit)
            .ToListAsync(cancellationToken);
        var tiers = await ReadTiersAsync(tasted.Select(card => card.Id), cancellationToken);
        return tasted.ConvertAll(card => card.Shown with { Tier = tiers[card.Id] });
    }

    private async Task<IReadOnlyDictionary<MemberId, Tier?>> ReadTiersAsync(
        IEnumerable<MemberId> members,
        CancellationToken cancellationToken)
    {
        var known = members.Distinct().ToList();
        return known is []
            ? new Dictionary<MemberId, Tier?>()
            : (await context.ReadStatisticsAsync(known, cancellationToken))
                .ToDictionary(member => member.Key, member => member.Value.Progress.Tier);
    }
}
