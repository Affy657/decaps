using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class FollowTests
{
    private static readonly MemberId Adrien = new(Guid.CreateVersion7());
    private static readonly MemberId Lucas = new(Guid.CreateVersion7());
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Links_a_member_to_another()
    {
        Follow.TryStart(Adrien, Lucas, Now, out var follow).Should().BeTrue();

        follow.Should().BeEquivalentTo(new { FollowerId = Adrien, FollowedId = Lucas, Since = Now });
    }

    [Fact]
    public void Refuses_to_follow_yourself()
    {
        Follow.TryStart(Adrien, Adrien, Now, out var follow).Should().BeFalse();

        follow.Should().BeNull();
    }
}
