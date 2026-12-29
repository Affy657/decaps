using AwesomeAssertions;
using Decaps.Domain.Usage;

namespace Decaps.UnitTests;

public sealed class WeekTests
{
    private static readonly DateTimeOffset Monday = new(2026, 12, 28, 0, 0, 0, TimeSpan.Zero);

    [Theory]
    [InlineData("2026-12-28T00:00:00Z")]
    [InlineData("2026-12-31T20:00:00Z")]
    [InlineData("2027-01-03T23:59:59Z")]
    [InlineData("2027-01-04T00:30:00+01:00")]
    public void Starts_on_monday_in_universal_time(string at)
    {
        var week = Week.Of(DateTimeOffset.Parse(at, System.Globalization.CultureInfo.InvariantCulture));

        week.Start.Should().Be(Monday);
        week.Start.Offset.Should().Be(TimeSpan.Zero);
        week.FirstDay.Should().Be(new DateOnly(2026, 12, 28));
    }

    [Fact]
    public void Counts_the_weeks_back()
    {
        Week.Of(Monday).Back(2).Start.Should().Be(Monday.AddDays(-14));
    }
}
