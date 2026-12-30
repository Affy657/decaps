using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using static Decaps.UnitTests.SampleMembers;

namespace Decaps.UnitTests;

public sealed class DeliverNotificationTests
{
    private const string Phone = "https://web.push.apple.com/phone";

    private static readonly DateTimeOffset Now = new(2026, 12, 30, 12, 0, 0, TimeSpan.Zero);
    private static readonly Notification Tasted =
        new Notification.BeerTasted(NotificationSender.Of(Lucas), SampleBeers.Blonde.Id, SampleBeers.Blonde.Name);

    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas, Manon } };
    private readonly InMemoryDevices _devices = new();
    private readonly InMemoryReceivedNotifications _received = new();

    [Fact]
    public async Task Keeps_what_each_member_received_even_without_a_phone()
    {
        _devices.Add(Adrien, Phone);

        await DeliverAsync(Tasted, Adrien, Manon);

        _received.Kept.Should().BeEquivalentTo(
            new[] { Adrien, Manon }.Select(recipient => new
            {
                RecipientId = recipient.Id,
                Kind = NotificationKind.BeerTasted,
                SenderId = (MemberId?)Lucas.Id,
                BeerId = SampleBeers.Blonde.Id,
                ReceivedAt = Now,
            }));
        _devices.Pushed.Should().Equal(new Pushed(Phone, Tasted, MemberLanguage.French));
    }

    [Fact]
    public async Task Keeps_a_notification_that_comes_from_nobody()
    {
        await DeliverAsync(new Notification.AdditionApproved(SampleBeers.Blonde.Id, SampleBeers.Blonde.Name), Adrien);

        _received.Kept.Should().ContainSingle().Which.SenderId.Should().BeNull();
    }

    private Task DeliverAsync(Notification notification, params Member[] recipients) =>
        _received.Deliver(_devices, _accounts, new FixedTime(Now)).ExecuteAsync(
            [.. recipients.Select(recipient => recipient.Id)],
            notification,
            TestContext.Current.CancellationToken);
}
