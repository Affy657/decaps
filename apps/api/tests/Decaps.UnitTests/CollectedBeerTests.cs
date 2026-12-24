using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class CollectedBeerTests
{
    private static readonly MemberId Member = new(Guid.CreateVersion7());
    private static readonly BeerId Beer = new(Guid.CreateVersion7());
    private static readonly DateTimeOffset Yesterday = new(2026, 12, 23, 20, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Starts_with_the_format_that_was_scanned()
    {
        var scan = ScanOf(BeerFormat.Can33, Yesterday);

        var collected = CollectedBeer.Uncap(Member, Beer, scan);

        collected.MemberId.Should().Be(Member);
        collected.BeerId.Should().Be(Beer);
        collected.AddedAt.Should().Be(Yesterday);
        collected.Formats.Select(format => (format.Format, format.Code, format.AddedAt))
            .Should().Equal((BeerFormat.Can33, scan.Code, Yesterday));
    }

    [Fact]
    public void Takes_a_format_once()
    {
        var collected = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Yesterday));

        collected.Add(ScanOf(BeerFormat.Bottle75, Yesterday.AddHours(1))).Should().BeTrue();
        collected.Add(ScanOf(BeerFormat.Bottle75, Yesterday.AddHours(2))).Should().BeFalse();

        collected.Formats.Select(format => (format.Format, format.AddedAt)).Should().Equal(
            (BeerFormat.Can33, Yesterday),
            (BeerFormat.Bottle75, Yesterday.AddHours(1)));
    }

    [Fact]
    public void Ignores_a_scan_sent_again()
    {
        var scan = ScanOf(BeerFormat.Can33, Yesterday);
        var collected = CollectedBeer.Uncap(Member, Beer, scan);

        collected.Add(scan with { Format = BeerFormat.Can50 }).Should().BeFalse();

        collected.Formats.Should().ContainSingle();
    }

    [Fact]
    public void Remembers_what_each_scan_brought()
    {
        var first = ScanOf(BeerFormat.Can33, Yesterday);
        var second = ScanOf(BeerFormat.Bottle75, Yesterday);
        var again = ScanOf(BeerFormat.Can33, Yesterday);
        var collected = CollectedBeer.Uncap(Member, Beer, first);
        collected.Add(second);
        collected.Add(again);

        collected.OutcomeOf(first.Id).Should().Be(ScanOutcome.NewBeer);
        collected.OutcomeOf(second.Id).Should().Be(ScanOutcome.NewFormat);
        collected.OutcomeOf(again.Id).Should().Be(ScanOutcome.AlreadyOwned);
    }

    private static BeerScan ScanOf(BeerFormat format, DateTimeOffset at)
    {
        Gtin.TryCreate("02000000000015", out var code);
        return new BeerScan(new ScanId(Guid.CreateVersion7()), code, format, at);
    }
}
