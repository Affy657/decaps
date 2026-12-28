using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class SignInAlertTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 28, 20, 0, 0, TimeSpan.Zero);
    private static readonly MemberId Adrien = SampleMembers.Adrien.Id;

    [Theory]
    [InlineData(2, true)]
    [InlineData(3, false)]
    public void Leaves_three_times_a_day_for_a_member(int earlier, bool isAllowed) =>
        SignInAlert.Send(Adrien, Now).IsAllowedAfter(To(_ => Adrien, earlier, Now.AddHours(-1)))
            .Should().Be(isAllowed);

    [Theory]
    [InlineData(9, true)]
    [InlineData(10, false)]
    public void Leaves_ten_times_a_day_for_everyone(int earlier, bool isAllowed) =>
        SignInAlert.Send(Adrien, Now).IsAllowedAfter(To(_ => new MemberId(Guid.NewGuid()), earlier, Now.AddHours(-1)))
            .Should().Be(isAllowed);

    [Fact]
    public void Forgets_the_alerts_of_the_day_before() =>
        SignInAlert.Send(Adrien, Now).IsAllowedAfter(To(_ => Adrien, 12, Now.AddDays(-1))).Should().BeTrue();

    private static List<SignInAlert> To(Func<int, MemberId> member, int count, DateTimeOffset at) =>
        [.. Enumerable.Range(0, count).Select(index => SignInAlert.Send(member(index), at))];
}
