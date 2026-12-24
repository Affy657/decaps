using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class FollowMemberTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);
    private static readonly Member Adrien = SampleMembers.Of("Adrien", new EmailHash("adrien"));
    private static readonly Member Lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));

    private readonly InMemoryFriendStore _friends = new() { Members = [Adrien, Lucas] };

    [Fact]
    public async Task Follows_a_member_found_by_username()
    {
        (await FollowAsync("Lucas")).Should().Be(FollowResult.Followed);

        _friends.Follows.Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new { FollowerId = Adrien.Id, FollowedId = Lucas.Id, Since = Now });
    }

    [Theory]
    [InlineData("Adrien", FollowResult.Yourself)]
    [InlineData("Nobody", FollowResult.UnknownMember)]
    public async Task Follows_nobody_else(string name, FollowResult expected)
    {
        (await FollowAsync(name)).Should().Be(expected);

        _friends.Follows.Should().BeEmpty();
    }

    private Task<FollowResult> FollowAsync(string name)
    {
        Username.TryCreate(name, out var username);
        return new FollowMember(_friends, new FixedTime(Now))
            .ExecuteAsync(Adrien.Id, username, TestContext.Current.CancellationToken);
    }
}
