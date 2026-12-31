using AwesomeAssertions;
using Decaps.Application.Additions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class AdditionLimitTests
{
    private static readonly MemberId Member = new(Guid.CreateVersion7());

    [Theory]
    [InlineData(1, 60)]
    [InlineData(15, 30)]
    public void Counts_twice_as_many_additions_a_day_during_the_opening_week(int dayOfJanuary, int count)
    {
        var now = new DateTimeOffset(2027, 1, dayOfJanuary, 20, 0, 0, TimeSpan.Zero);

        AdditionLimit.Of(Member, now).Should().Be(new AdditionLimit(Member, count, now.AddDays(-1)));
    }
}
