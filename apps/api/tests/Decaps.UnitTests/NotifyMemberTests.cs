using AwesomeAssertions;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.UnitTests;

public sealed class NotifyMemberTests
{
    private const string Phone = "https://web.push.apple.com/phone";
    private const string Tablet = "https://web.push.apple.com/tablet";

    private static readonly DateTimeOffset Now = new(2026, 12, 25, 20, 0, 0, TimeSpan.Zero);
    private static readonly Member Lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));
    private static readonly Member Emma = SampleMembers.Of("Emma", new EmailHash("emma"), MemberLanguage.English);
    private static readonly Notification Followed = new Notification.NewFollower(NotificationSender.Of(Lucas));

    private readonly InMemoryAccounts _accounts = new() { Members = { Lucas } };
    private readonly InMemoryDevices _devices = new();
    private readonly InMemoryMutedNotifications _muted = new();
    private readonly InMemoryReceivedNotifications _received = new();

    [Fact]
    public async Task Reaches_every_device_of_the_member_in_their_language()
    {
        _devices.Add(Lucas, Phone);
        _devices.Add(Lucas, Tablet);

        await NotifyAsync();

        _devices.Pushed.Should().BeEquivalentTo(
        [
            new Pushed(Phone, Followed, MemberLanguage.French),
            new Pushed(Tablet, Followed, MemberLanguage.French),
        ]);
        _devices.Addresses.Should().Equal(Phone, Tablet);
    }

    [Fact]
    public async Task Forgets_a_device_that_no_longer_exists()
    {
        _devices.Add(Lucas, Phone);
        _devices.Add(Lucas, Tablet);
        _devices.Gone.Add(Phone);

        var reached = await NotifyAsync();

        reached.Should().Be(1);
        _devices.Addresses.Should().Equal(Tablet);
    }

    [Fact]
    public async Task Sends_nothing_to_a_member_without_a_device()
    {
        _accounts.Members.Clear();

        await NotifyAsync();

        _devices.Pushed.Should().BeEmpty();
    }

    [Fact]
    public async Task Reaches_several_members_each_in_their_language()
    {
        _accounts.Members.Add(Emma);
        _devices.Add(Lucas, Phone);
        _devices.Add(Emma, Tablet);

        await NotifyAsync(Lucas, Emma);

        _devices.Pushed.Should().Equal(
            new Pushed(Phone, Followed, MemberLanguage.French),
            new Pushed(Tablet, Followed, MemberLanguage.English));
    }

    [Fact]
    public async Task Leaves_alone_only_who_muted_this_kind()
    {
        _accounts.Members.Add(Emma);
        _devices.Add(Lucas, Phone);
        _devices.Add(Emma, Tablet);
        _muted.Mute(Lucas, NotificationKind.BeerReceived, NotificationKind.NewFollower);
        _muted.Mute(Emma, NotificationKind.BeerReceived);

        var reached = await NotifyAsync(Lucas, Emma);

        reached.Should().Be(1);
        _devices.Pushed.Should().Equal(new Pushed(Tablet, Followed, MemberLanguage.English));
    }

    [Fact]
    public async Task Counts_what_each_member_has_not_seen()
    {
        _accounts.Members.Add(Emma);
        _devices.Add(Lucas, Phone);
        _devices.Add(Emma, Tablet);
        Receive(Lucas, times: 3);
        Receive(Emma, times: 1);

        await NotifyAsync(Lucas, Emma);

        _devices.Pushed.Select(pushed => pushed.NewCount).Should().Equal(3, 1);
    }

    [Fact]
    public async Task Counts_a_notification_that_the_app_does_not_keep()
    {
        _devices.Add(Lucas, Phone);

        await NotifyAsync();

        _devices.Pushed.Should().ContainSingle().Which.NewCount.Should().Be(1);
    }

    [Theory]
    [InlineData(DeviceSystem.Android, 1)]
    [InlineData(DeviceSystem.Iphone, 1)]
    [InlineData(DeviceSystem.Mac, 1)]
    [InlineData(DeviceSystem.MacOrIpad, null)]
    [InlineData(null, null)]
    public async Task Gives_no_number_to_what_could_be_Safari_on_a_Mac(DeviceSystem? system, int? count)
    {
        _devices.Add(Lucas, Phone, system);

        await NotifyAsync();

        _devices.Pushed.Should().ContainSingle().Which.NewCount.Should().Be(count);
    }

    private void Receive(Member member, int times) =>
        _received.Kept.AddRange(Enumerable.Range(0, times).Select(_ => ReceivedNotification.Of(Followed, member.Id, Now)));

    private Task<int> NotifyAsync(params Member[] members) =>
        new NotifyMember(_devices, _accounts, _muted, _received, _devices, new FixedTime(Now)).ExecuteAsync(
            members is [] ? [Lucas.Id] : [.. members.Select(member => member.Id)],
            Followed,
            TestContext.Current.CancellationToken);
}
