using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class WishTests
{
    [Fact]
    public void Keeps_its_member_and_its_day_when_it_follows_the_beer_that_absorbed_its_own()
    {
        var kept = new BeerId(Guid.CreateVersion7());
        var wish = Wish.For(
            new MemberId(Guid.CreateVersion7()),
            SampleBeers.Blonde.Id,
            new DateTimeOffset(2026, 12, 29, 13, 0, 0, TimeSpan.Zero));

        wish.MoveTo(kept).Should().BeEquivalentTo(new { wish.MemberId, BeerId = kept, wish.MadeAt });
    }
}
