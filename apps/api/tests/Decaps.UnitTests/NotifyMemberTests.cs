using AwesomeAssertions;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class NotifyMemberTests
{
    private const string Phone = "https://web.push.apple.com/phone";
    private const string Tablet = "https://web.push.apple.com/tablet";

    private static readonly DateTimeOffset Now = new(2026, 12, 25, 20, 0, 0, TimeSpan.Zero);
    private static readonly Member Lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));
    private static readonly Notification Followed = new Notification.NewFollower(Lucas.Username);

    private readonly InMemoryAccounts _accounts = new() { Members = { Lucas } };
    private readonly InMemoryDevices _devices = new();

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

        await NotifyAsync();

        _devices.Addresses.Should().Equal(Tablet);
    }

    [Fact]
    public async Task Sends_nothing_to_a_member_without_a_device()
    {
        _accounts.Members.Clear();

        await NotifyAsync();

        _devices.Pushed.Should().BeEmpty();
    }

    private Task NotifyAsync() =>
        new NotifyMember(_devices, _accounts, _devices, new FixedTime(Now))
            .ExecuteAsync(Lucas.Id, Followed, TestContext.Current.CancellationToken);
}
