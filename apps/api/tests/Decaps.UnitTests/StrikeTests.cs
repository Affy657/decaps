using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class StrikeTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 30, 22, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset SixMonthsAgo = Now.AddMonths(-6);

    private readonly Member _lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));

    [Fact]
    public void Says_why_it_was_given_and_about_which_beer()
    {
        BeerName.TryCreate("Canular Cerise", out var beer);
        var id = new StrikeId(Guid.CreateVersion7());

        var strike = Strike.Give(id, _lucas.Id, new Offence(StrikeReason.FakeBeer, beer), Now);

        strike.Id.Should().Be(id);
        strike.MemberId.Should().Be(_lucas.Id);
        strike.Reason.Should().Be(StrikeReason.FakeBeer);
        strike.BeerName.Should().Be(beer);
        strike.GivenAt.Should().Be(Now);
        strike.AcknowledgedAt.Should().BeNull();
    }

    [Fact]
    public void Remembers_when_the_member_first_read_it()
    {
        var strike = GivenAt(Now);

        strike.Acknowledge(Now.AddDays(1));
        strike.Acknowledge(Now.AddDays(2));

        strike.AcknowledgedAt.Should().Be(Now.AddDays(1));
    }

    [Fact]
    public void Counts_for_six_months()
    {
        var strike = GivenAt(SixMonthsAgo);

        strike.CountsAt(SixMonthsAgo.AddSeconds(-1)).Should().BeFalse();
        strike.CountsAt(SixMonthsAgo).Should().BeTrue();
        strike.CountsAt(Now.AddSeconds(-1)).Should().BeTrue();
        strike.CountsAt(Now).Should().BeFalse();
    }

    [Fact]
    public void Warns_then_blocks_the_additions_then_suspends_the_account()
    {
        new Standing([]).NextEffectAt(Now).Should().Be(StrikeEffect.Warning);
        new Standing([GivenAt(SixMonthsAgo)]).NextEffectAt(Now).Should().Be(StrikeEffect.Warning);
        new Standing([GivenAt(Now.AddDays(-1))]).NextEffectAt(Now).Should().Be(StrikeEffect.AdditionsBlocked);
        new Standing([GivenAt(Now.AddDays(-2)), GivenAt(Now.AddDays(-1))])
            .NextEffectAt(Now).Should().Be(StrikeEffect.AccountSuspended);
    }

    [Fact]
    public void Blocks_the_additions_for_thirty_days_after_the_second_strike()
    {
        new Standing([]).AdditionsBlockedUntil.Should().BeNull();
        new Standing([GivenAt(Now)]).AdditionsBlockedUntil.Should().BeNull();
        new Standing([GivenAt(SixMonthsAgo), GivenAt(Now)]).AdditionsBlockedUntil.Should().BeNull();
        new Standing([GivenAt(Now), GivenAt(Now.AddDays(-10))])
            .AdditionsBlockedUntil.Should().Be(Now.AddDays(30));
    }

    [Fact]
    public void Keeps_the_block_when_the_first_strike_expires_meanwhile()
    {
        var first = GivenAt(SixMonthsAgo.AddDays(1));

        new Standing([first, GivenAt(Now)]).AdditionsBlockedUntil.Should().Be(Now.AddDays(30));
    }

    [Fact]
    public void Blocks_a_member_until_the_day_that_the_strikes_say()
    {
        _lucas.Answer(new Standing([GivenAt(Now.AddDays(-1)), GivenAt(Now)]));

        _lucas.AreAdditionsBlockedAt(Now.AddDays(30).AddSeconds(-1)).Should().BeTrue();
        _lucas.AreAdditionsBlockedAt(Now.AddDays(30)).Should().BeFalse();

        _lucas.Answer(new Standing([GivenAt(Now)]));

        _lucas.AreAdditionsBlockedAt(Now).Should().BeFalse();
    }

    [Fact]
    public void Suspends_the_account_at_the_third_strike()
    {
        var first = GivenAt(Now.AddDays(-2));
        var second = GivenAt(Now.AddDays(-1));
        var third = GivenAt(Now);
        var standing = new Standing([first, second, third]);

        new Standing([first, second]).SuspendedAt.Should().BeNull();
        new Standing([GivenAt(SixMonthsAgo), second, third]).SuspendedAt.Should().BeNull();
        standing.SuspendedAt.Should().Be(Now);
        standing.EndOfBlockOf(second).Should().Be(Now.AddDays(29));
        standing.EndOfBlockOf(third).Should().BeNull();
        standing.Suspends(second).Should().BeFalse();
        standing.Suspends(third).Should().BeTrue();
    }

    [Fact]
    public void Suspends_the_account_at_once_for_a_serious_case()
    {
        var serious = GivenAt(Now, isSerious: true);
        var standing = new Standing([serious, GivenAt(Now.AddDays(1))]);

        standing.SuspendedAt.Should().Be(Now);
        standing.Suspends(serious).Should().BeTrue();
        standing.EndOfBlockOf(serious).Should().BeNull();
    }

    [Fact]
    public void Leaves_a_suspended_member_thirty_days_before_the_account_goes()
    {
        _lucas.IsSuspended.Should().BeFalse();
        _lucas.DeletionAt.Should().BeNull();

        _lucas.Answer(new Standing([GivenAt(Now, isSerious: true)]));

        _lucas.IsSuspended.Should().BeTrue();
        _lucas.DeletionAt.Should().Be(Now.AddDays(30));

        _lucas.Answer(new Standing([]));

        _lucas.IsSuspended.Should().BeFalse();
        _lucas.DeletionAt.Should().BeNull();
    }

    [Fact]
    public void Keeps_the_address_of_a_deleted_member_out_for_a_year()
    {
        var exclusion = Exclusion.Of(_lucas, Now);

        exclusion.EmailHash.Should().Be(_lucas.EmailHash);
        exclusion.EndsAt.Should().Be(Now.AddYears(1));
    }

    private Strike GivenAt(DateTimeOffset at, bool isSerious = false) => Strike.Give(
        new StrikeId(Guid.CreateVersion7()),
        _lucas.Id,
        new Offence(StrikeReason.FakeBeer, IsSerious: isSerious),
        at);
}
