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
    private static readonly DateTimeOffset Today = Yesterday.AddDays(1);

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
        var collected = WithTwoFormats();

        collected.Add(ScanOf(BeerFormat.Bottle75, Yesterday.AddHours(2))).Should().BeFalse();

        DatedFormatsOf(collected).Should().Equal(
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

    [Fact]
    public void Gives_a_removed_beer_back_with_its_opinion_and_its_dates()
    {
        var collected = WithTwoFormats();
        Rating.TryCreate(4.5m, out var rating);
        collected.Rate(rating);
        collected.Like(isLiked: true);

        collected.Remove(Today);
        collected.IsOwned.Should().BeFalse();
        collected.Formats.Should().BeEmpty();

        collected.Restore();
        collected.Should().BeEquivalentTo(
            new { IsOwned = true, Rating = rating, IsLiked = true, AddedAt = Yesterday });
        DatedFormatsOf(collected).Should().Equal(
            (BeerFormat.Can33, Yesterday),
            (BeerFormat.Bottle75, Yesterday.AddHours(1)));
    }

    [Fact]
    public void Leaves_out_the_formats_removed_before_the_beer()
    {
        var collected = WithTwoFormats();
        collected.RemoveFormat(BeerFormat.Can33, Today);
        collected.Remove(Today.AddMinutes(1));

        collected.Restore();
        collected.Restore();

        FormatsOf(collected).Should().Equal(BeerFormat.Bottle75);
    }

    [Fact]
    public void Gives_a_removed_format_back()
    {
        var collected = WithTwoFormats();

        collected.RemoveFormat(BeerFormat.Can33, Today);
        FormatsOf(collected).Should().Equal(BeerFormat.Bottle75);

        collected.RestoreFormat(BeerFormat.Can33);
        DatedFormatsOf(collected).Should().Contain((BeerFormat.Can33, Yesterday));
    }

    [Fact]
    public void Goes_away_with_its_last_format()
    {
        var collected = WithTwoFormats();

        collected.RemoveFormat(BeerFormat.Can33, Today);
        collected.RemoveFormat(BeerFormat.Bottle75, Today.AddMinutes(1));

        collected.IsOwned.Should().BeFalse();
    }

    [Fact]
    public void Keeps_the_first_removal_when_it_is_sent_again()
    {
        var collected = WithTwoFormats();
        collected.RemoveFormat(BeerFormat.Can33, Today);
        collected.Remove(Today.AddMinutes(1));

        collected.RemoveFormat(BeerFormat.Can33, Today.AddMinutes(1));
        collected.Remove(Today.AddMinutes(2));
        collected.Restore();

        FormatsOf(collected).Should().Equal(BeerFormat.Bottle75);
    }

    [Fact]
    public void Tells_when_a_format_was_never_there()
    {
        var collected = WithTwoFormats();

        collected.RemoveFormat(BeerFormat.Keg500, Today).Should().BeFalse();
        collected.RestoreFormat(BeerFormat.Keg500).Should().BeFalse();
        collected.RemoveFormat(BeerFormat.Can33, Today).Should().BeTrue();
        collected.RestoreFormat(BeerFormat.Can33).Should().BeTrue();
    }

    [Fact]
    public void Starts_again_when_a_removed_beer_is_scanned()
    {
        var collected = WithTwoFormats();
        Rating.TryCreate(4.5m, out var rating);
        collected.Rate(rating);
        collected.Like(isLiked: true);
        collected.Remove(Today);
        var scan = ScanOf(BeerFormat.Can33, Today.AddHours(1));

        collected.Add(scan).Should().BeTrue();

        collected.OutcomeOf(scan.Id).Should().Be(ScanOutcome.NewBeer);
        collected.Should().BeEquivalentTo(
            new { IsOwned = true, Rating = (Rating?)null, IsLiked = false, AddedAt = scan.At });
        DatedFormatsOf(collected).Should().Equal((BeerFormat.Can33, scan.At));
    }

    [Fact]
    public void Forgets_the_formats_removed_before_it_started_again()
    {
        var collected = WithTwoFormats();
        collected.Remove(Today);
        collected.Add(ScanOf(BeerFormat.Can33, Today.AddHours(1)));

        collected.RestoreFormat(BeerFormat.Bottle75).Should().BeFalse();
        collected.Restore();

        FormatsOf(collected).Should().Equal(BeerFormat.Can33);
    }

    [Fact]
    public void Stays_removed_when_an_old_scan_is_sent_again()
    {
        var scan = ScanOf(BeerFormat.Can33, Yesterday);
        var collected = CollectedBeer.Uncap(Member, Beer, scan);
        collected.Remove(Today);

        collected.Add(scan).Should().BeFalse();

        collected.IsOwned.Should().BeFalse();
        collected.OutcomeOf(scan.Id).Should().Be(ScanOutcome.NewBeer);
        collected.FormatOf(scan.Id).Should().Be(BeerFormat.Can33);
    }

    [Fact]
    public void Takes_a_removed_format_as_a_new_one()
    {
        var collected = WithTwoFormats();
        collected.RemoveFormat(BeerFormat.Can33, Today);
        var scan = ScanOf(BeerFormat.Can33, Today.AddHours(1));

        collected.Add(scan).Should().BeTrue();

        collected.OutcomeOf(scan.Id).Should().Be(ScanOutcome.NewFormat);
        collected.AddedAt.Should().Be(Yesterday);
        DatedFormatsOf(collected).Should().Contain((BeerFormat.Can33, scan.At));
    }

    private static IEnumerable<BeerFormat> FormatsOf(CollectedBeer collected) =>
        collected.Formats.Select(format => format.Format);

    private static IEnumerable<(BeerFormat Format, DateTimeOffset AddedAt)> DatedFormatsOf(CollectedBeer collected) =>
        collected.Formats.Select(format => (format.Format, format.AddedAt));

    private static CollectedBeer WithTwoFormats()
    {
        var collected = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Yesterday));
        collected.Add(ScanOf(BeerFormat.Bottle75, Yesterday.AddHours(1)));
        return collected;
    }

    private static BeerScan ScanOf(BeerFormat format, DateTimeOffset at)
    {
        Gtin.TryCreate("02000000000015", out var code);
        return new BeerScan(new ScanId(Guid.CreateVersion7()), code, format, at);
    }
}
