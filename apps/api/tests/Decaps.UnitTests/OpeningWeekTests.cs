using System.Globalization;
using AwesomeAssertions;
using Decaps.Domain.Collections;

namespace Decaps.UnitTests;

public sealed class OpeningWeekTests
{
    [Theory]
    [InlineData("2026-12-30T22:59:59Z", 30)]
    [InlineData("2026-12-30T23:00:00Z", 60)]
    [InlineData("2027-01-07T22:59:59Z", 60)]
    [InlineData("2027-01-07T23:00:00Z", 30)]
    public void Doubles_a_limit_from_the_opening_to_the_seventh_of_January_in_Paris(string now, int expected) =>
        OpeningWeek.Raise(30, DateTimeOffset.Parse(now, CultureInfo.InvariantCulture)).Should().Be(expected);
}
