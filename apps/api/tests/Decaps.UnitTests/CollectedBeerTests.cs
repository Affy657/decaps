using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class CollectedBeerTests
{
    private static readonly MemberId Member = new(Guid.CreateVersion7());
    private static readonly BeerId Beer = new(Guid.CreateVersion7());
    private static readonly BeerId OtherBeer = new(Guid.CreateVersion7());
    private static readonly DateTimeOffset Yesterday = new(2026, 12, 23, 20, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Today = Yesterday.AddDays(1);
    private static readonly Taste BitterTaste = new() { Bitter = IntensityOf(4), Sweet = IntensityOf(1) };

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
        collected.Describe(BitterTaste);

        collected.Remove(Today);
        collected.IsOwned.Should().BeFalse();
        collected.Formats.Should().BeEmpty();

        collected.Restore();
        collected.Should().BeEquivalentTo(
            new { IsOwned = true, Rating = rating, IsLiked = true, Taste = BitterTaste, AddedAt = Yesterday });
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
        collected.Describe(BitterTaste);
        collected.Remove(Today);
        var scan = ScanOf(BeerFormat.Can33, Today.AddHours(1));

        collected.Add(scan).Should().BeTrue();

        collected.OutcomeOf(scan.Id).Should().Be(ScanOutcome.NewBeer);
        collected.Should().BeEquivalentTo(
            new { IsOwned = true, Rating = (Rating?)null, IsLiked = false, Taste = Taste.Unknown, AddedAt = scan.At });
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
    public void Stops_being_a_discovery_when_it_starts_again()
    {
        var collected = Discovery();
        collected.Remove(Today);

        collected.Restore();
        collected.IsDiscovery.Should().BeTrue();

        collected.Remove(Today);
        collected.Add(ScanOf(BeerFormat.Can33, Today.AddHours(1)));
        collected.IsDiscovery.Should().BeFalse();
    }

    [Fact]
    public void Stays_a_discovery_when_its_duplicate_leaves_the_catalog()
    {
        var absorbing = CollectedBeer.Uncap(Member, OtherBeer, ScanOf(BeerFormat.Can50, Today));
        absorbing.Absorb(Discovery());

        absorbing.IsDiscovery.Should().BeTrue();
        Discovery().MoveTo(OtherBeer).IsDiscovery.Should().BeTrue();
    }

    [Fact]
    public void Leaves_the_discovery_behind_when_the_code_was_the_one_of_another_beer()
    {
        var collected = Discovery();
        var disputed = ScanOf(BeerFormat.Can50, Today) with { Code = SampleCodes.Next() };
        collected.Add(disputed);

        collected.TakeOut(disputed.Code).IsDiscovery.Should().BeFalse();
        collected.IsDiscovery.Should().BeTrue();
        collected.TakeOut(collected.Formats[0].Code).IsDiscovery.Should().BeFalse();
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

    [Fact]
    public void Moves_to_another_beer_with_everything()
    {
        var collected = WithTwoFormats();
        collected.Rate(RatingOf(4));
        collected.Like(true);
        collected.Describe(BitterTaste);
        collected.RemoveFormat(BeerFormat.Bottle75, Today);

        var moved = collected.MoveTo(OtherBeer);

        moved.Should().BeEquivalentTo(collected, options => options.Excluding(beer => beer.BeerId));
        moved.BeerId.Should().Be(OtherBeer);
        moved.Taste.Should().Be(BitterTaste);
        moved.RestoreFormat(BeerFormat.Bottle75).Should().BeTrue();
        moved.Formats.Should().HaveCount(2);
    }

    [Fact]
    public void Loses_the_format_of_a_code_that_was_refused()
    {
        var collected = WithTwoFormats();
        var refused = SampleCodes.Next();
        collected.Add(ScanOf(BeerFormat.Can50, Today) with { Code = refused });

        collected.Discard(refused);

        FormatsOf(collected).Should().Equal(BeerFormat.Can33, BeerFormat.Bottle75);
    }

    [Fact]
    public void Gives_away_the_formats_of_a_code_and_keeps_its_opinion()
    {
        var collected = WithTwoFormats();
        collected.Rate(RatingOf(4));
        collected.Describe(BitterTaste);
        var disputed = ScanOf(BeerFormat.Can50, Today) with { Code = SampleCodes.Next() };
        collected.Add(disputed);

        var taken = collected.TakeOut(disputed.Code);

        FormatsOf(collected).Should().Equal(BeerFormat.Can33, BeerFormat.Bottle75);
        collected.Rating.Should().Be(RatingOf(4));
        DatedFormatsOf(taken).Should().Equal((BeerFormat.Can50, Today));
        taken.AddedAt.Should().Be(Today);
        taken.ScanId.Should().Be(disputed.Id);
        taken.Rating.Should().BeNull();
        collected.Taste.Should().Be(BitterTaste);
        taken.Taste.Should().Be(Taste.Unknown);
    }

    [Fact]
    public void Starts_from_its_oldest_format_left_when_it_gives_away_the_first_one()
    {
        var disputed = ScanOf(BeerFormat.Can33, Yesterday) with { Code = SampleCodes.Next() };
        var kept = ScanOf(BeerFormat.Bottle75, Today);
        var collected = CollectedBeer.Uncap(Member, Beer, disputed);
        collected.Add(ScanOf(BeerFormat.Can50, Today.AddHours(1)));
        collected.Add(kept);

        var taken = collected.TakeOut(disputed.Code);

        (taken.ScanId, taken.AddedAt).Should().Be((disputed.Id, Yesterday));
        (collected.ScanId, collected.AddedAt).Should().Be((kept.Id, Today));
    }

    [Fact]
    public void Corrects_a_misread_code_and_nothing_else()
    {
        var collected = WithTwoFormats();
        var misread = ScanOf(BeerFormat.Can50, Today) with { Code = SampleCodes.Next() };
        collected.Add(misread);
        var before = collected.MoveTo(Beer);
        var right = SampleCodes.Next();

        collected.CorrectCode(misread.Code, right);

        collected.Formats.Single(format => format.Format == BeerFormat.Can50).Code.Should().Be(right);
        collected.Formats.Where(format => format.Code == right).Should().ContainSingle();
        collected.Should().BeEquivalentTo(before, options => options.For(beer => beer.Formats).Exclude(format => format.Code));
    }

    [Fact]
    public void Gives_its_opinion_with_its_last_format()
    {
        var scan = ScanOf(BeerFormat.Can33, Yesterday);
        var collected = CollectedBeer.Uncap(Member, Beer, scan);
        collected.Rate(RatingOf(4));
        collected.Like(true);
        collected.Describe(BitterTaste);

        var taken = collected.TakeOut(scan.Code);

        collected.IsForgotten.Should().BeTrue();
        taken.Rating.Should().Be(RatingOf(4));
        taken.IsLiked.Should().BeTrue();
        taken.Taste.Should().Be(BitterTaste);
        taken.AddedAt.Should().Be(Yesterday);
    }

    [Fact]
    public void Takes_its_place_in_the_favorites_with_its_last_format()
    {
        var scan = ScanOf(BeerFormat.Can33, Yesterday);
        var collected = CollectedBeer.Uncap(Member, Beer, scan);
        collected.Add(ScanOf(BeerFormat.Can50, Yesterday));
        collected.RemoveFormat(BeerFormat.Can50, Today);
        collected.PutInFavorites(2, BeerFormat.Can33);

        var taken = collected.TakeOut(scan.Code);

        (taken.FavoritePosition, taken.FavoriteFormat).Should().Be((2, BeerFormat.Can33));
        (collected.FavoritePosition, collected.FavoriteFormat).Should().Be((null, null));
    }

    [Fact]
    public void Keeps_the_format_shown_in_the_favorites_until_another_is_chosen()
    {
        var collected = WithTwoFormats();

        collected.PutInFavorites(0, BeerFormat.Bottle75);
        collected.PutInFavorites(1, format: null);
        collected.FavoriteFormat.Should().Be(BeerFormat.Bottle75);
        collected.PutInFavorites(1, BeerFormat.Can33);
        collected.FavoriteFormat.Should().Be(BeerFormat.Can33);
        collected.LeaveFavorites();

        (collected.FavoritePosition, collected.FavoriteFormat).Should().Be((null, null));
    }

    [Theory]
    [InlineData(BeerFormat.Can33, BeerFormat.Can50, BeerFormat.Can50)]
    [InlineData(BeerFormat.Can33, BeerFormat.Bottle75, BeerFormat.Bottle75)]
    [InlineData(BeerFormat.Bottle75, BeerFormat.Can50, BeerFormat.Bottle75)]
    public void Shows_the_right_format_in_the_favorites_after_a_correction(BeerFormat chosen, BeerFormat right, BeerFormat expected)
    {
        var scan = ScanOf(BeerFormat.Can33, Yesterday) with { Code = SampleCodes.Next() };
        var collected = CollectedBeer.Uncap(Member, Beer, scan);
        collected.Add(ScanOf(BeerFormat.Bottle75, Yesterday));
        collected.PutInFavorites(0, chosen);

        collected.CorrectFormat(scan.Code, BeerFormat.Can33, right, Today);

        collected.FavoriteFormat.Should().Be(expected);
    }

    [Theory]
    [InlineData(null, BeerFormat.Bottle75, BeerFormat.Bottle75)]
    [InlineData(BeerFormat.Can33, BeerFormat.Bottle75, BeerFormat.Can33)]
    public void Shows_the_format_of_the_other_beer_when_it_had_none(BeerFormat? kept, BeerFormat other, BeerFormat expected)
    {
        var absorbing = Favorite(0, kept);
        var joined = Favorite(0, kept);

        absorbing.Absorb(Favorite(1, other));
        joined.Join(Favorite(1, other));

        absorbing.FavoriteFormat.Should().Be(expected);
        joined.FavoriteFormat.Should().Be(expected);
        Favorite(1, other).MoveTo(OtherBeer).FavoriteFormat.Should().Be(other);
    }

    [Theory]
    [InlineData(1, 3, 1)]
    [InlineData(3, 1, 1)]
    [InlineData(null, 2, 2)]
    [InlineData(2, null, 2)]
    [InlineData(null, null, null)]
    public void Takes_the_best_place_in_the_favorites_when_it_absorbs_another(int? kept, int? duplicate, int? expected)
    {
        var absorbing = Favorite(kept);
        var joined = Favorite(kept);

        absorbing.Absorb(Favorite(duplicate));
        joined.Join(Favorite(duplicate));

        absorbing.FavoritePosition.Should().Be(expected);
        joined.FavoritePosition.Should().Be(expected);
        Favorite(duplicate).MoveTo(OtherBeer).FavoritePosition.Should().Be(duplicate);
    }

    [Fact]
    public void Leaves_the_favorites_when_it_starts_again_from_zero()
    {
        var collected = Favorite(1, BeerFormat.Can33);
        collected.Remove(Today);

        collected.Add(ScanOf(BeerFormat.Can33, Today));

        (collected.FavoritePosition, collected.FavoriteFormat).Should().Be((null, null));
    }

    [Fact]
    public void Keeps_its_own_formats_when_it_is_joined()
    {
        var kept = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Today));
        kept.Rate(RatingOf(3));
        var moved = WithTwoFormats();
        moved.Rate(RatingOf(5));
        moved.Like(true);

        kept.Join(moved);

        kept.AddedAt.Should().Be(Today);
        kept.Rating.Should().Be(RatingOf(3));
        kept.IsLiked.Should().BeTrue();
        DatedFormatsOf(kept).Should().BeEquivalentTo([
            (BeerFormat.Can33, Today),
            (BeerFormat.Bottle75, Yesterday.AddHours(1))]);
    }

    [Fact]
    public void Takes_the_taste_of_the_beer_it_absorbs_when_it_has_none()
    {
        var kept = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Today));
        var duplicate = WithTwoFormats();
        duplicate.Describe(BitterTaste);

        kept.Absorb(duplicate);

        kept.Taste.Should().Be(BitterTaste);
    }

    [Fact]
    public void Keeps_its_own_taste_whole_when_it_absorbs_another_one()
    {
        var kept = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Today));
        var fruity = new Taste { Fruity = IntensityOf(5) };
        kept.Describe(fruity);
        var duplicate = WithTwoFormats();
        duplicate.Describe(BitterTaste);

        kept.Absorb(duplicate);

        kept.Taste.Should().Be(fruity);
    }

    [Fact]
    public void Starts_again_when_a_removed_beer_is_joined()
    {
        var kept = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Today));
        kept.Remove(Today);

        kept.Join(WithTwoFormats());

        kept.AddedAt.Should().Be(Yesterday);
        FormatsOf(kept).Should().BeEquivalentTo([BeerFormat.Can33, BeerFormat.Bottle75]);
    }

    [Fact]
    public void Absorbs_the_same_beer_recorded_twice()
    {
        var kept = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Today));
        kept.Rate(RatingOf(3));
        var duplicate = WithTwoFormats();
        duplicate.Rate(RatingOf(5));
        duplicate.Like(true);

        kept.Absorb(duplicate);

        kept.BeerId.Should().Be(Beer);
        kept.AddedAt.Should().Be(Yesterday);
        kept.ScanId.Should().Be(duplicate.ScanId);
        kept.Rating.Should().Be(RatingOf(3));
        kept.IsLiked.Should().BeTrue();
        DatedFormatsOf(kept).Should().BeEquivalentTo([
            (BeerFormat.Can33, Yesterday),
            (BeerFormat.Bottle75, Yesterday.AddHours(1))]);
    }

    [Fact]
    public void Keeps_the_older_date_when_it_absorbs_a_later_beer()
    {
        var kept = WithTwoFormats();
        var duplicate = CollectedBeer.Uncap(Member, OtherBeer, ScanOf(BeerFormat.Can33, Today));
        duplicate.Rate(RatingOf(5));

        kept.Absorb(duplicate);

        kept.AddedAt.Should().Be(Yesterday);
        kept.Rating.Should().Be(RatingOf(5));
        DatedFormatsOf(kept).Should().Contain((BeerFormat.Can33, Yesterday));
    }

    [Fact]
    public void Still_knows_the_removed_formats_of_the_beer_it_absorbs()
    {
        var kept = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can50, Today));
        var scan = ScanOf(BeerFormat.Can33, Yesterday);
        var duplicate = CollectedBeer.Uncap(Member, OtherBeer, scan);
        duplicate.Remove(Today);

        kept.Absorb(duplicate);

        kept.Add(scan).Should().BeFalse();
        FormatsOf(kept).Should().Equal(BeerFormat.Can50);
        kept.RestoreFormat(BeerFormat.Can33).Should().BeTrue();
    }

    [Fact]
    public void Absorbs_no_opinion_of_a_removed_beer()
    {
        var kept = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can50, Today));
        var duplicate = WithTwoFormats();
        duplicate.Like(true);
        duplicate.Remove(Today);

        kept.Absorb(duplicate);

        kept.IsLiked.Should().BeFalse();
        kept.AddedAt.Should().Be(Today);
        FormatsOf(kept).Should().Equal(BeerFormat.Can50);
    }

    [Fact]
    public void Comes_back_when_it_absorbs_a_beer_that_the_member_still_owns()
    {
        var kept = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Yesterday.AddDays(-1)));
        kept.Rate(RatingOf(2));
        kept.Remove(Today);
        var duplicate = WithTwoFormats();

        kept.Absorb(duplicate);

        kept.AddedAt.Should().Be(Yesterday);
        kept.Rating.Should().BeNull();
        DatedFormatsOf(kept).Should().BeEquivalentTo(DatedFormatsOf(duplicate));
    }

    [Fact]
    public void Gives_back_the_format_of_a_code_that_was_corrected_by_mistake()
    {
        var (collected, code) = WithACodeToCorrect();

        collected.CorrectFormat(code, BeerFormat.Can33, BeerFormat.Can50, Today);
        FormatsOf(collected).Should().Equal(BeerFormat.Can50);
        collected.CorrectFormat(code, BeerFormat.Can50, BeerFormat.Can33, Today);

        DatedFormatsOf(collected).Should().BeEquivalentTo([(BeerFormat.Can33, Yesterday), (BeerFormat.Can50, Today)]);
    }

    [Fact]
    public void Follows_a_code_that_is_corrected_again_to_another_format()
    {
        var (collected, code) = WithACodeToCorrect();

        collected.CorrectFormat(code, BeerFormat.Can33, BeerFormat.Can50, Today);
        collected.CorrectFormat(code, BeerFormat.Can50, BeerFormat.Can44, Today);

        DatedFormatsOf(collected).Should().BeEquivalentTo([(BeerFormat.Can44, Yesterday), (BeerFormat.Can50, Today)]);
    }

    [Fact]
    public void Leaves_out_a_format_that_was_removed_before_the_correction()
    {
        var (collected, code) = WithACodeToCorrect();
        collected.RemoveFormat(BeerFormat.Can33, Today);

        collected.CorrectFormat(code, BeerFormat.Can33, BeerFormat.Can50, Today);
        collected.CorrectFormat(code, BeerFormat.Can50, BeerFormat.Can33, Today);

        FormatsOf(collected).Should().Equal(BeerFormat.Can50);
    }

    [Fact]
    public void Stays_removed_when_the_correction_of_a_code_is_undone()
    {
        var (collected, code) = WithACodeToCorrect();
        collected.CorrectFormat(code, BeerFormat.Can33, BeerFormat.Can50, Today);
        collected.Remove(Today.AddHours(1));

        collected.CorrectFormat(code, BeerFormat.Can50, BeerFormat.Can33, Today.AddHours(2));

        collected.IsOwned.Should().BeFalse();
    }

    private static (CollectedBeer Collected, Gtin Code) WithACodeToCorrect()
    {
        var code = SampleCodes.Next();
        var collected = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Yesterday) with { Code = code });
        collected.Add(ScanOf(BeerFormat.Can50, Today));
        return (collected, code);
    }

    private static IEnumerable<BeerFormat> FormatsOf(CollectedBeer collected) =>
        collected.Formats.Select(format => format.Format);

    private static IEnumerable<(BeerFormat Format, DateTimeOffset AddedAt)> DatedFormatsOf(CollectedBeer collected) =>
        collected.Formats.Select(format => (format.Format, format.AddedAt));

    private static Rating RatingOf(decimal stars)
    {
        Rating.TryCreate(stars, out var rating);
        return rating;
    }

    private static Intensity IntensityOf(int level)
    {
        Intensity.TryCreate(level, out var intensity);
        return intensity;
    }

    private static CollectedBeer Favorite(int? position, BeerFormat? format = null)
    {
        var collected = WithTwoFormats();
        if (position is { } place)
        {
            collected.PutInFavorites(place, format);
        }

        return collected;
    }

    private static CollectedBeer Discovery()
    {
        var collected = CollectedBeer.Uncap(Member, Beer, ScanOf(BeerFormat.Can33, Yesterday));
        collected.Discover();
        return collected;
    }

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
