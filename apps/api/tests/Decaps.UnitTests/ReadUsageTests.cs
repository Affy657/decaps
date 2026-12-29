using AwesomeAssertions;
using Decaps.Application.Usage;
using Decaps.Domain.Usage;

namespace Decaps.UnitTests;

public sealed class ReadUsageTests
{
    private static readonly DateTimeOffset Now = new(2027, 2, 10, 20, 0, 0, TimeSpan.Zero);
    private static readonly Week ThisWeek = Week.Of(Now);

    private readonly InMemoryUsage _usage = new();

    [Fact]
    public async Task Counts_the_members_of_this_week_before_reading()
    {
        await ReadAsync();

        _usage.MemberCounts.Should().Equal(ThisWeek);
    }

    [Fact]
    public async Task Shows_the_last_six_weeks_in_order()
    {
        _usage.Weeks.AddRange(Enumerable.Range(0, 8).Select(back => UseOf(ThisWeek.Back(back))));

        var weeks = (await ReadAsync()).Weeks;

        weeks.Select(use => use.Week).Should().Equal(Enumerable.Range(0, 6).Select(back => ThisWeek.Back(5 - back)));
    }

    [Fact]
    public async Task Starts_at_the_first_week_that_was_counted()
    {
        _usage.Weeks.Add(UseOf(ThisWeek.Back(1)));
        _usage.Weeks.Add(UseOf(ThisWeek));

        (await ReadAsync()).Weeks.Select(use => use.Week).Should().Equal(ThisWeek.Back(1), ThisWeek);
    }

    [Fact]
    public async Task Shows_zero_for_a_week_when_nobody_came()
    {
        _usage.Weeks.Add(UseOf(ThisWeek.Back(2)));

        (await ReadAsync()).Weeks.Should().Equal(
            UseOf(ThisWeek.Back(2)),
            WeekOfUse.Empty(ThisWeek.Back(1)),
            WeekOfUse.Empty(ThisWeek));
    }

    [Fact]
    public async Task Asks_who_came_back_among_the_members_who_had_a_week_to_do_so()
    {
        (await ReadAsync()).Returning.Should().Be(new ReturningMembers(JoinedCount: 9, ReturnedCount: 6));

        _usage.JoinedUntil.Should().Be(Now.AddDays(-7));
    }

    private static WeekOfUse UseOf(Week week) =>
        new(week, MemberCount: 4, ScanCount: 30, AddedBeerCount: 12, FollowCount: 3, SentBeerCount: 2);

    private Task<UsageReport> ReadAsync() =>
        new ReadUsage(_usage, new FixedTime(Now)).ExecuteAsync(TestContext.Current.CancellationToken);
}
