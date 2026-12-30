using Decaps.Application.Friends;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemorySentBeers(Beer sentBeer, params Member[] followers) : ISentBeerStore
{
    public List<SentBeer> Sent { get; } = [];

    public bool IsOwned { get; set; } = true;

    public bool IsChecked { get; set; } = true;

    public Member? AlreadyHasIt { get; set; }

    public InMemoryReceivedNotifications Received { get; } = new();

    public AnnounceTasting AnnounceTasting(InMemoryAccounts accounts, InMemoryDevices devices, TimeProvider time) =>
        new(this, accounts, Received.Deliver(devices, accounts, time), time);

    public Task<BeerToSend?> ReadBeerToSendAsync(MemberId sender, BeerId beer, CancellationToken cancellationToken) =>
        Task.FromResult(IsOwned && beer == sentBeer.Id
            ? new BeerToSend(sentBeer, IsChecked, [.. followers.Select(follower => RecipientOf(sender, follower))])
            : null);

    public Task<IReadOnlyList<SentBeer>?> AddUnlessTooManyAsync(
        MemberId sender,
        IReadOnlyList<SentBeer> sent,
        SendingLimit limit,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var kept = sent.Where(added => !Sent.Exists(known =>
            known.SenderId == sender && known.RecipientId == added.RecipientId && known.BeerId == added.BeerId)).ToList();
        if (Sent.Count(known => known.SenderId == sender && known.SentAt > limit.Since) + kept.Count > limit.Count)
        {
            return Task.FromResult<IReadOnlyList<SentBeer>?>(null);
        }

        Sent.AddRange(kept);
        return Task.FromResult<IReadOnlyList<SentBeer>?>(kept);
    }

    public Task<IReadOnlyList<MemberId>> TasteAsync(
        MemberId recipient,
        BeerId beer,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var tasted = Sent.FindAll(sent => sent.RecipientId == recipient && sent.BeerId == beer && sent.TastedAt is null);
        tasted.ForEach(sent => sent.Taste(at));
        return Task.FromResult<IReadOnlyList<MemberId>>(tasted.ConvertAll(sent => sent.SenderId));
    }

    public Task<IReadOnlyList<SentBy>> ReadSendersAsync(
        MemberId recipient,
        BeerId beer,
        CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<SentBy>>(
        [
            .. Sent.Where(sent => sent.RecipientId == recipient && sent.BeerId == beer).Select(sent =>
            {
                var sender = followers.Single(follower => follower.Id == sent.SenderId);
                return new SentBy(sender.Username, sender.BadgeColor, Tier: null, Photo: null, sent.Word, Rating: null);
            }),
        ]);

    public Task<SentBeers> ReadAsync(MemberId member, DateTimeOffset since, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    private Recipient RecipientOf(MemberId sender, Member follower) => new(
        follower.Id,
        follower.Username,
        follower.BadgeColor,
        Tier: null,
        Photo: null,
        follower == AlreadyHasIt,
        Sent.Exists(sent => sent.SenderId == sender && sent.RecipientId == follower.Id));
}
