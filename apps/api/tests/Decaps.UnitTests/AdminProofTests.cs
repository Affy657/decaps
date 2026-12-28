using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class AdminProofTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 28, 20, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Opens_the_admin_for_half_a_day_and_the_sensitive_actions_for_a_quarter_of_an_hour()
    {
        var session = Session.OpenAt(Now, new MemberId(Guid.CreateVersion7()), SessionToken.Generate(), device: default);
        session.AdminProofAt(Now).Should().Be(AdminProof.None);

        session.ProveAdmin(Now);

        session.AdminProofAt(Now).Should().Be(AdminProof.Recent);
        session.AdminProofAt(Now.AddMinutes(15).AddSeconds(-1)).Should().Be(AdminProof.Recent);
        session.AdminProofAt(Now.AddMinutes(15)).Should().Be(AdminProof.Open);
        session.AdminProofAt(Now.AddHours(12).AddSeconds(-1)).Should().Be(AdminProof.Open);
        session.AdminProofAt(Now.AddHours(12)).Should().Be(AdminProof.None);
    }
}
