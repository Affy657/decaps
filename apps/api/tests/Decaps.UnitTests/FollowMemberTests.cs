using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class FollowMemberTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);
    private static readonly Member Adrien = SampleMembers.Of("Adrien", new EmailHash("adrien"));
    private static readonly Member Lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));

    private readonly InMemoryFriendStore _friends = new() { Members = [Adrien, Lucas] };
    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas } };
    private readonly InMemoryDevices _devices = new();

    [Fact]
    public async Task Follows_a_member_found_by_username()
    {
        (await FollowAsync("Lucas")).Should().Be(FollowResult.Followed);

        _friends.Follows.Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new { FollowerId = Adrien.Id, FollowedId = Lucas.Id, Since = Now });
    }

    [Fact]
    public async Task Tells_the_followed_member_once()
    {
        _devices.Add(Lucas, "https://web.push.apple.com/phone");
        _devices.Add(Adrien, "https://web.push.apple.com/other");

        await FollowAsync("Lucas");
        await FollowAsync("Lucas");

        _devices.Pushed.Should().Equal(
            new Pushed("https://web.push.apple.com/phone", new Notification.NewFollower(Adrien.Username), MemberLanguage.French));
    }

    [Fact]
    public async Task Tells_the_followed_member_even_when_the_follower_leaves_at_once()
    {
        _devices.Add(Lucas, "https://web.push.apple.com/phone");

        await FollowAsync("Lucas", leavesAtOnce: true);

        _devices.Pushed.Should().ContainSingle();
    }

    [Theory]
    [InlineData("Adrien", FollowResult.Yourself)]
    [InlineData("Nobody", FollowResult.UnknownMember)]
    public async Task Follows_nobody_else(string name, FollowResult expected)
    {
        (await FollowAsync(name)).Should().Be(expected);

        _friends.Follows.Should().BeEmpty();
        _devices.Pushed.Should().BeEmpty();
    }

    private Task<FollowResult> FollowAsync(string name, bool leavesAtOnce = false)
    {
        Username.TryCreate(name, out var username);
        var time = new FixedTime(Now);
        return new FollowMember(_friends, _accounts, new NotifyMember(_devices, _accounts, _devices, time), time)
            .ExecuteAsync(Adrien.Id, username, leavesAtOnce ? new CancellationToken(canceled: true) : TestContext.Current.CancellationToken);
    }
}
