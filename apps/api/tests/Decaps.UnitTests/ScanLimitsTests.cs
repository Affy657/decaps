using AwesomeAssertions;
using Decaps.Domain.Collections;

namespace Decaps.UnitTests;

public sealed class ScanLimitsTests
{
    private static readonly DateTimeOffset Now = new(2027, 1, 15, 22, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset OpeningNight = new(2026, 12, 31, 22, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Leaves_the_first_ten_beers_of_a_member_free()
    {
        ScanLimits.WaitAfter(Enumerable.Repeat(Now, 10), Now).Should().Be(TimeSpan.Zero);
        ScanLimits.WaitAfter(Enumerable.Repeat(Now, 14), Now).Should().Be(TimeSpan.Zero);
        ScanLimits.WaitAfter(Enumerable.Repeat(Now, 15), Now).Should().Be(TimeSpan.FromMinutes(10));
    }

    [Theory]
    [InlineData(5, 10)]
    [InlineData(8, 60)]
    [InlineData(15, 240)]
    [InlineData(30, 1440)]
    public void Holds_each_limit_over_its_period(int count, int minutes)
    {
        var period = TimeSpan.FromMinutes(minutes);
        var oldest = Now - period + TimeSpan.FromSeconds(1);

        ScanLimits.WaitAfter(AfterTheFreeOnes(count - 1, oldest), Now).Should().BeLessThan(TimeSpan.FromSeconds(1));
        ScanLimits.WaitAfter(AfterTheFreeOnes(count, oldest), Now).Should().Be(TimeSpan.FromSeconds(1));
        ScanLimits.WaitAfter(AfterTheFreeOnes(count, Now - period), Now).Should().Be(TimeSpan.Zero);
    }

    [Theory]
    [InlineData(10, 10)]
    [InlineData(16, 60)]
    [InlineData(30, 240)]
    [InlineData(60, 1440)]
    public void Doubles_each_limit_during_the_opening_week(int count, int minutes)
    {
        var oldest = OpeningNight - TimeSpan.FromMinutes(minutes) + TimeSpan.FromSeconds(1);

        ScanLimits.WaitAfter(AfterTheFreeOnes(count - 1, oldest), OpeningNight).Should().BeLessThan(TimeSpan.FromSeconds(1));
        ScanLimits.WaitAfter(AfterTheFreeOnes(count, oldest), OpeningNight).Should().Be(TimeSpan.FromSeconds(1));
    }

    [Fact]
    public void Waits_for_enough_beers_to_leave_the_period()
    {
        DateTimeOffset[] recent =
        [
            Now.AddMinutes(-9), Now.AddMinutes(-8), Now.AddMinutes(-7), Now.AddMinutes(-3), Now.AddMinutes(-2), Now.AddMinutes(-1),
        ];

        ScanLimits.WaitAfter([.. LongAgo(), .. recent], Now).Should().Be(TimeSpan.FromMinutes(2));
    }

    [Fact]
    public void Keeps_the_longest_wait()
    {
        var hourly = Enumerable.Range(0, 8).Select(rank => Now.AddMinutes(-rank));

        ScanLimits.WaitAfter([.. LongAgo(), .. hourly], Now).Should().Be(TimeSpan.FromMinutes(53));
    }

    private static IEnumerable<DateTimeOffset> LongAgo() => Enumerable.Repeat(Now.AddYears(-1), 10);

    private static IEnumerable<DateTimeOffset> AfterTheFreeOnes(int count, DateTimeOffset at) =>
        [.. LongAgo(), .. Enumerable.Repeat(at, count)];
}
