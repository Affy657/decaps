using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class SentBeerTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 25, 21, 0, 0, TimeSpan.Zero);

    private readonly SentBeer _sent = SentBeer.Send(
        new MemberId(Guid.CreateVersion7()),
        new MemberId(Guid.CreateVersion7()),
        SampleBeers.Blonde.Id,
        SentWord.LookAtTheLabel,
        Now);

    [Fact]
    public void Remembers_the_first_taste_only()
    {
        _sent.Taste(Now.AddDays(1));
        _sent.Taste(Now.AddDays(2));

        _sent.TastedAt.Should().Be(Now.AddDays(1));
    }

    [Fact]
    public void Keeps_everything_when_it_follows_the_beer_that_absorbed_its_own()
    {
        var kept = new BeerId(Guid.CreateVersion7());
        _sent.Taste(Now.AddDays(1));

        _sent.MoveTo(kept).Should().BeEquivalentTo(new
        {
            _sent.SenderId,
            _sent.RecipientId,
            BeerId = kept,
            _sent.Word,
            _sent.SentAt,
            _sent.TastedAt,
        });
    }
}
