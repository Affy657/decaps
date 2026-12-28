using AwesomeAssertions;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class CheerTests
{
    private static readonly MemberId Adrien = new(Guid.CreateVersion7());
    private static readonly MemberId Lucas = new(Guid.CreateVersion7());
    private static readonly ScanId Scan = new(Guid.CreateVersion7());
    private static readonly DateTimeOffset Now = new(2026, 12, 25, 20, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Greets_the_new_beer_of_a_friend()
    {
        Cheer.TryRaise(Adrien, Lucas, Scan, Now, out var cheer).Should().BeTrue();

        cheer.Should().BeEquivalentTo(new { MemberId = Adrien, FriendId = Lucas, ScanId = Scan, RaisedAt = Now });
    }

    [Fact]
    public void Refuses_to_cheer_yourself()
    {
        Cheer.TryRaise(Adrien, Adrien, Scan, Now, out var cheer).Should().BeFalse();

        cheer.Should().BeNull();
    }
}
