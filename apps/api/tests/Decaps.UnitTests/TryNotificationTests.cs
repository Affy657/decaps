using AwesomeAssertions;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using static Decaps.UnitTests.SampleMembers;

namespace Decaps.UnitTests;

public sealed class TryNotificationTests
{
    private const string Phone = "https://web.push.apple.com/phone";
    private const string Tablet = "https://web.push.apple.com/tablet";

    private static readonly DateTimeOffset Now = new(2026, 12, 29, 21, 0, 0, TimeSpan.Zero);
    private static readonly Beer Blonde = SampleBeers.Blonde;

    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas } };
    private readonly InMemoryCatalog _catalog = new();
    private readonly InMemoryCollectionStore _collection = new(Blonde);
    private readonly InMemoryDevices _devices = new();
    private readonly InMemoryMutedNotifications _muted = new();
    private readonly InMemoryReceivedNotifications _received = new();
    private readonly List<int> _pushedWhenWaiting = [];
    private readonly HurriedTime _time;

    public TryNotificationTests()
    {
        _time = new HurriedTime(Now, () => _pushedWhenWaiting.Add(_devices.Pushed.Count));
        Gtin.TryCreate("02000000000015", out var code);
        _collection.Stored = CollectedBeer.Uncap(
            Adrien.Id,
            Blonde.Id,
            new BeerScan(new ScanId(Guid.CreateVersion7()), code, BeerFormat.Can33, Now));
    }

    public static TheoryData<NotificationKind, Notification> Kinds => new()
    {
        { NotificationKind.NewFollower, new Notification.NewFollower(NotificationSender.Of(Adrien)) },
        { NotificationKind.CheerReceived, new Notification.CheerReceived(NotificationSender.Of(Adrien), Blonde.Id, Blonde.Name) },
        { NotificationKind.BeerReceived, new Notification.BeerReceived(NotificationSender.Of(Adrien), Blonde.Id, Blonde.Name) },
        { NotificationKind.BeerTasted, new Notification.BeerTasted(NotificationSender.Of(Adrien), Blonde.Id, Blonde.Name) },
        { NotificationKind.AdditionApproved, new Notification.AdditionApproved(Blonde.Id, Blonde.Name) },
        { NotificationKind.PhotoApproved, new Notification.PhotoApproved(Blonde.Id, Blonde.Name, IsInCatalog: true) },
        { NotificationKind.ChangeApproved, new Notification.ChangeApproved(Blonde.Id, Blonde.Name, EarnedFacts: 1) },
    };

    private static Notification Several => new Notification.SeveralApproved(NotificationKind.AdditionApproved, Count: 8);

    [Theory]
    [MemberData(nameof(Kinds), DisableDiscoveryEnumeration = true)]
    public async Task Sends_the_real_notification_to_the_phone_that_asks(NotificationKind kind, Notification expected)
    {
        _devices.Add(Adrien, Phone);
        _devices.Add(Lucas, Tablet);

        var trial = await TryAsync(kind);

        _devices.Pushed.Should().Equal(new Pushed(Phone, expected, MemberLanguage.French));
        trial.Should().Be(new NotificationTrial(Devices: 1, Reached: 1, IsMuted: false));
    }

    [Fact]
    public void Tries_every_kind_of_notification() =>
        Kinds.Select(row => row.Data.Item2.GetType()).Append(Several.GetType()).Should().BeEquivalentTo(typeof(Notification).GetNestedTypes());

    [Fact]
    public async Task Sends_the_notification_of_several_approvals()
    {
        _devices.Add(Adrien, Phone);

        await TryAsync(NotificationKind.AdditionApproved, isSeveral: true);

        _devices.Pushed.Should().Equal(new Pushed(Phone, Several, MemberLanguage.French));
    }

    [Fact]
    public async Task Leaves_time_to_lock_the_phone()
    {
        _devices.Add(Adrien, Phone);

        await TryAsync(NotificationKind.NewFollower);

        _time.Waits.Should().Equal(TimeSpan.FromSeconds(5));
        _pushedWhenWaiting.Should().Equal(0);
    }

    [Fact]
    public async Task Answers_at_once_when_no_phone_receives_notifications()
    {
        var trial = await TryAsync(NotificationKind.NewFollower);

        trial.Should().Be(new NotificationTrial(Devices: 0, Reached: 0, IsMuted: false));
        _time.Waits.Should().BeEmpty();
    }

    [Fact]
    public async Task Tells_how_many_phones_it_reached()
    {
        _devices.Add(Adrien, Phone);
        _devices.Add(Adrien, Tablet);
        _devices.Gone.Add(Tablet);

        var trial = await TryAsync(NotificationKind.NewFollower);

        trial.Should().Be(new NotificationTrial(Devices: 2, Reached: 1, IsMuted: false));
    }

    [Fact]
    public async Task Answers_at_once_when_this_kind_is_muted()
    {
        _devices.Add(Adrien, Phone);
        _muted.Mute(Adrien, NotificationKind.NewFollower);

        var trial = await TryAsync(NotificationKind.NewFollower);

        trial.Should().Be(new NotificationTrial(Devices: 1, Reached: 0, IsMuted: true));
        _time.Waits.Should().BeEmpty();
    }

    [Fact]
    public async Task Takes_a_beer_of_the_catalog_when_the_collection_is_empty()
    {
        _devices.Add(Adrien, Phone);
        _collection.Stored = null;
        var amber = new Beer { Id = new BeerId(Guid.CreateVersion7()), Name = "Bobard Ambrée" };
        _catalog.Add(amber);

        await TryAsync(NotificationKind.AdditionApproved);

        _devices.Pushed.Should().ContainSingle()
            .Which.Notification.Should().Be(new Notification.AdditionApproved(amber.Id, amber.Name));
    }

    private Task<NotificationTrial> TryAsync(NotificationKind kind, bool isSeveral = false) =>
        new TryNotification(
            _devices,
            _accounts,
            _collection,
            _catalog,
            _muted,
            new NotifyMember(_devices, _accounts, _muted, _received, _devices, _time),
            _time).ExecuteAsync(Adrien.Id, kind, isSeveral);
}
