using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using static Decaps.UnitTests.SampleMembers;

namespace Decaps.UnitTests;

public sealed class AnnounceTastingTests
{
    private const string PhoneOfAdrien = "https://web.push.apple.com/adrien";
    private const string PhoneOfManon = "https://web.push.apple.com/manon";

    private static readonly DateTimeOffset Now = new(2026, 12, 25, 21, 0, 0, TimeSpan.Zero);

    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas, Manon } };
    private readonly InMemoryDevices _devices = new();
    private readonly InMemorySentBeers _sentBeers = new(SampleBeers.Blonde, Adrien, Manon);

    [Fact]
    public async Task Tells_every_friend_who_sent_the_beer_once()
    {
        _devices.Add(Adrien, PhoneOfAdrien);
        _devices.Add(Manon, PhoneOfManon);
        SendTo(Lucas, from: Adrien);
        SendTo(Lucas, from: Manon);

        await AnnounceAsync(Lucas);
        await AnnounceAsync(Lucas);

        var tasted = new Notification.BeerTasted(NotificationSender.Of(Lucas), SampleBeers.Blonde.Id, SampleBeers.Blonde.Name);
        _devices.Pushed.Should().BeEquivalentTo(
        [
            new Pushed(PhoneOfAdrien, tasted, MemberLanguage.French),
            new Pushed(PhoneOfManon, tasted, MemberLanguage.French),
        ]);
        _sentBeers.Received.Kept.Select(kept => kept.RecipientId).Should().BeEquivalentTo([Adrien.Id, Manon.Id]);
        _sentBeers.Sent.Should().OnlyContain(sent => sent.TastedAt == Now);
    }

    [Fact]
    public async Task Answers_who_sent_the_beer_each_time()
    {
        SendTo(Lucas, from: Adrien);

        var first = await AnnounceAsync(Lucas);

        first.Should().ContainSingle().Which.Should().Be(
            new SentBy(ShownMember.Of(Adrien, tier: null), SentWord.YourKind, Rating: null));
        (await AnnounceAsync(Lucas)).Should().Equal(first);
    }

    [Fact]
    public async Task Says_nothing_about_a_beer_that_nobody_sent()
    {
        _devices.Add(Adrien, PhoneOfAdrien);
        SendTo(Manon, from: Adrien);

        (await AnnounceAsync(Lucas)).Should().BeEmpty();

        _devices.Pushed.Should().BeEmpty();
    }

    private void SendTo(Member recipient, Member from) =>
        _sentBeers.Sent.Add(SentBeer.Send(from.Id, recipient.Id, SampleBeers.Blonde.Id, SentWord.YourKind, Now.AddDays(-2)));

    private Task<IReadOnlyList<SentBy>> AnnounceAsync(Member taster) =>
        _sentBeers.AnnounceTasting(_accounts, _devices, new FixedTime(Now)).ExecuteAsync(taster.Id, SampleBeers.Blonde);
}
