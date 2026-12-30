using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.UnitTests;

public sealed class RaiseCheerTests
{
    private const string Phone = "https://web.push.apple.com/phone";

    private static readonly DateTimeOffset Now = new(2026, 12, 25, 20, 0, 0, TimeSpan.Zero);
    private static readonly Member Adrien = SampleMembers.Of("Adrien", new EmailHash("adrien"));
    private static readonly Member Lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));
    private static readonly BeerId Sornette = new(Guid.CreateVersion7());
    private static readonly NewBeer Discovery = new(Lucas.Id, new ScanId(Guid.CreateVersion7()), "Sornette");

    private readonly InMemoryCheers _cheers = new() { NewBeers = { [(Lucas.Username, Sornette)] = Discovery } };
    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas } };
    private readonly InMemoryDevices _devices = new();
    private readonly InMemorySentNotifications _sent = new();
    private readonly InMemoryReceivedNotifications _received = new();

    [Fact]
    public async Task Keeps_the_cheer_on_the_scan_that_brought_the_beer()
    {
        (await RaiseAsync(Adrien, Sornette)).Should().BeTrue();

        _cheers.Cheers.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new { MemberId = Adrien.Id, FriendId = Lucas.Id, ScanId = Discovery.Scan, RaisedAt = Now });
    }

    [Fact]
    public async Task Tells_the_friend_once_even_when_the_member_leaves_at_once()
    {
        _devices.Add(Lucas, Phone);
        _devices.Add(Adrien, "https://web.push.apple.com/other");

        await RaiseAsync(Adrien, Sornette, leavesAtOnce: true);
        (await RaiseAsync(Adrien, Sornette)).Should().BeTrue();

        _devices.Pushed.Should().Equal(new Pushed(
            Phone,
            new Notification.CheerReceived(NotificationSender.Of(Adrien), Sornette, "Sornette"),
            MemberLanguage.French));
        _received.Kept.Should().ContainSingle().Which.Kind.Should().Be(NotificationKind.CheerReceived);
    }

    [Fact]
    public async Task Tells_the_friend_once_for_each_beer_when_the_member_starts_again()
    {
        var other = new BeerId(Guid.CreateVersion7());
        _cheers.NewBeers[(Lucas.Username, other)] = Discovery with { Scan = new ScanId(Guid.CreateVersion7()) };
        _devices.Add(Lucas, Phone);
        await RaiseAsync(Adrien, Sornette);
        _cheers.Cheers.Clear();

        await RaiseAsync(Adrien, Sornette);
        await RaiseAsync(Adrien, other);

        _devices.Pushed.Select(pushed => pushed.Notification).Should().Equal(
            new Notification.CheerReceived(NotificationSender.Of(Adrien), Sornette, "Sornette"),
            new Notification.CheerReceived(NotificationSender.Of(Adrien), other, "Sornette"));
    }

    [Fact]
    public async Task Refuses_your_own_beer()
    {
        _devices.Add(Lucas, Phone);

        (await RaiseAsync(Lucas, Sornette)).Should().BeFalse();

        _cheers.Cheers.Should().BeEmpty();
        _devices.Pushed.Should().BeEmpty();
    }

    [Fact]
    public async Task Finds_no_beer_that_the_friend_does_not_have()
    {
        (await RaiseAsync(Adrien, new BeerId(Guid.CreateVersion7()))).Should().BeFalse();

        _cheers.Cheers.Should().BeEmpty();
    }

    private Task<bool> RaiseAsync(Member member, BeerId beer, bool leavesAtOnce = false)
    {
        var time = new FixedTime(Now);
        var notifyOnceADay = new NotifyOnceADay(_sent, _received.Deliver(_devices, _accounts, time));
        return new RaiseCheer(_cheers, _accounts, notifyOnceADay, time).ExecuteAsync(
            member.Id,
            Lucas.Username,
            beer,
            leavesAtOnce ? new CancellationToken(canceled: true) : TestContext.Current.CancellationToken);
    }
}
