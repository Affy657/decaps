using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Tests;
using static Decaps.UnitTests.BlondeCodes;

namespace Decaps.UnitTests;

public sealed class RecordScanTests
{
    private static readonly Member Adrien = SampleMembers.Of("Adrien", new EmailHash("hash of adrien"));
    private static readonly Member Lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    private readonly InMemoryCatalog _catalog = BlondeCodes.Catalog();
    private readonly InMemoryClaims _claims = new();
    private readonly InMemoryCollectionStore _collections = new(SampleBeers.Blonde);
    private readonly InMemorySentBeers _sentBeers = new(SampleBeers.Blonde, Lucas);
    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas } };
    private readonly KnownAdmins _admins = new();

    [Fact]
    public async Task Adds_a_beer_never_scanned()
    {
        var collected = await CollectAsync(CanCode);

        collected.Outcome.Should().Be(ScanOutcome.NewBeer);
        collected.Format.Should().Be(BeerFormat.Can33);
        collected.Beer.AddedAt.Should().Be(Now);
        collected.NewTraits.Should().Be(new BeerTraits(BeerColor.Blonde, null, "La Factice"));
        collected.EarnedExperience.Should().Be(25);
        collected.Collection.Progress.Experience.Should().Be(25);
    }

    [Fact]
    public async Task Discovers_a_beer_that_nobody_has()
    {
        _collections.IsNeverSeen = true;
        var scan = new ScanId(Guid.CreateVersion7());

        var discovered = (ScanResult.Collected)await ScanAsync(CanCode, scan: scan);
        _collections.IsNeverSeen = false;
        var again = (ScanResult.Collected)await ScanAsync(CanCode, scan: scan);

        (discovered.IsDiscovery, discovered.EarnedExperience).Should().Be((true, 45));
        (again.IsDiscovery, again.EarnedExperience).Should().Be((true, 45));
    }

    [Fact]
    public async Task Adds_no_beer_written_ahead_without_its_photo()
    {
        _catalog.WrittenAhead.Add(SampleBeers.Blonde.Id);

        (await ScanAsync(CanCode)).Should().BeOfType<ScanResult.UnknownCode>();

        _collections.IsEmpty.Should().BeTrue();
    }

    [Fact]
    public async Task Discovers_nothing_with_another_format()
    {
        await CollectAsync(CanCode);
        _collections.IsNeverSeen = true;

        var collected = await CollectAsync(BottleCode);

        (collected.IsDiscovery, collected.EarnedExperience).Should().Be((false, 5));
        _collections.Stored!.IsDiscovery.Should().BeFalse();
    }

    [Fact]
    public async Task Keeps_a_can_that_is_not_a_beer_out_of_the_beers()
    {
        (await ScanAsync(InMemoryExtras.GullCode)).Should().Be(
            new ScanResult.NotABeer(new ScannedExtra(InMemoryExtras.Gull, Collected: null)));

        _collections.IsEmpty.Should().BeTrue();
    }

    [Fact]
    public async Task Adds_a_new_format_to_the_same_beer()
    {
        await CollectAsync(CanCode);

        var collected = await CollectAsync(BottleCode);

        collected.Outcome.Should().Be(ScanOutcome.NewFormat);
        collected.Beer.Formats.Select(format => format.Format).Should().Equal(BeerFormat.Can33, BeerFormat.Bottle33);
        collected.Collection.Beers.Should().ContainSingle();
        collected.EarnedExperience.Should().Be(5);
        collected.Collection.Progress.Experience.Should().Be(30);
    }

    [Fact]
    public async Task Earns_nothing_for_a_format_already_there()
    {
        await CollectAsync(CanCode);

        var collected = await CollectAsync(CanCode);

        collected.Outcome.Should().Be(ScanOutcome.AlreadyOwned);
        collected.EarnedExperience.Should().Be(0);
        collected.Collection.Progress.Experience.Should().Be(25);
    }

    [Fact]
    public async Task Gives_the_same_answer_when_a_scan_is_sent_again()
    {
        var scan = new ScanId(Guid.CreateVersion7());
        var first = await ScanAsync(CanCode, scan: scan);

        var second = await ScanAsync(CanCode, scan: scan);

        second.Should().BeEquivalentTo(first, options => options.PreferringRuntimeMemberTypes());
    }

    [Fact]
    public async Task Keeps_the_first_format_when_the_same_scan_comes_back_with_another()
    {
        var scan = new ScanId(Guid.CreateVersion7());
        await ScanAsync(UnsortedCode, BeerFormat.Can33, scan);

        var again = await ScanAsync(UnsortedCode, BeerFormat.Can50, scan);

        again.Should().BeOfType<ScanResult.Collected>().Which.Format.Should().Be(BeerFormat.Can33);
    }

    [Fact]
    public async Task Asks_for_the_format_that_the_code_does_not_tell()
    {
        (await ScanAsync(UnsortedCode)).Should().Be(new ScanResult.FormatNeeded(SampleBeers.Blonde));

        _collections.IsEmpty.Should().BeTrue();
    }

    [Fact]
    public async Task Takes_the_format_that_the_member_chose()
    {
        (await CollectAsync(UnsortedCode, BeerFormat.Magnum150)).Format.Should().Be(BeerFormat.Magnum150);
    }

    [Fact]
    public async Task Asks_the_first_member_only_for_the_format_of_a_code()
    {
        await CollectAsync(UnsortedCode, BeerFormat.Magnum150);

        (await CollectAsync(UnsortedCode)).Format.Should().Be(BeerFormat.Magnum150);
    }

    [Fact]
    public async Task Tells_the_member_when_the_format_of_the_code_is_their_pick()
    {
        (await CollectAsync(UnsortedCode, BeerFormat.Magnum150)).IsFormatPicked.Should().BeTrue();
        (await CollectAsync(UnsortedCode)).IsFormatPicked.Should().BeTrue();
        (await CollectAsync(CanCode)).IsFormatPicked.Should().BeFalse();
    }

    [Fact]
    public async Task Keeps_the_pick_quiet_while_the_additions_of_the_member_are_blocked()
    {
        _collections.IsBlocked = true;

        (await CollectAsync(UnsortedCode, BeerFormat.Magnum150)).IsFormatPicked.Should().BeFalse();
        (await CollectAsync(UnsortedCode)).IsFormatPicked.Should().BeFalse();
    }

    [Fact]
    public async Task Believes_the_catalog_rather_than_the_member()
    {
        (await CollectAsync(CanCode, BeerFormat.Magnum150)).Format.Should().Be(BeerFormat.Can33);
    }

    [Fact]
    public async Task Does_not_count_a_pack()
    {
        (await ScanAsync(PackCode)).Should().Be(new ScanResult.Pack());
        (await ScanAsync(LonePackCode)).Should().Be(new ScanResult.Pack());

        _collections.IsEmpty.Should().BeTrue();
    }

    [Fact]
    public async Task Believes_the_member_who_disputed_the_code_until_the_check()
    {
        _claims.Claimed = SampleBeers.Blonde with { Id = new BeerId(Guid.CreateVersion7()) };

        await CollectAsync(CanCode);

        _collections.Stored!.BeerId.Should().Be(_claims.Claimed.Id);
    }

    [Fact]
    public async Task Says_when_the_code_is_unknown()
    {
        (await ScanAsync(UnknownCode)).Should().Be(new ScanResult.UnknownCode(IsFirstAddition: true));
    }

    [Fact]
    public async Task Adds_a_beer_once_when_two_scans_cross()
    {
        var other = new BeerScan(new ScanId(Guid.CreateVersion7()), BottleCode, BeerFormat.Bottle33, Now);
        _collections.SavedMeanwhile = CollectedBeer.Uncap(Adrien.Id, SampleBeers.Blonde.Id, other);

        var collected = await CollectAsync(CanCode);

        collected.Outcome.Should().Be(ScanOutcome.NewFormat);
        collected.Beer.Formats.Select(format => format.Format).Should().Equal(BeerFormat.Bottle33, BeerFormat.Can33);
    }

    [Fact]
    public async Task Gives_up_a_scan_that_is_refused_again_and_again()
    {
        _collections.RefusesEverySave = true;

        await FluentActions.Awaiting(() => ScanAsync(CanCode)).Should().ThrowAsync<InvalidOperationException>();
    }

    [Fact]
    public async Task Reads_the_catalog_again_when_the_beer_leaves_it_during_the_scan()
    {
        _collections.SavedMeanwhile = CollectedBeer.Uncap(
            Adrien.Id,
            SampleBeers.Blonde.Id,
            new BeerScan(new ScanId(Guid.CreateVersion7()), BottleCode, BeerFormat.Bottle33, Now));
        _catalog.ReadsLeft = 1;

        (await ScanAsync(CanCode)).Should().Be(new ScanResult.UnknownCode(IsFirstAddition: true));
    }

    [Fact]
    public async Task Does_not_bring_back_a_removed_beer_when_an_old_scan_is_sent_again()
    {
        var scan = new ScanId(Guid.CreateVersion7());
        await ScanAsync(CanCode, scan: scan);
        _collections.Stored!.Remove(Now);

        var again = (await ScanAsync(CanCode, scan: scan)).Should().BeOfType<ScanResult.Collected>().Subject;

        again.Outcome.Should().Be(ScanOutcome.NewBeer);
        again.Format.Should().Be(BeerFormat.Can33);
        again.Collection.Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Says_who_had_sent_the_new_beer_even_when_the_scan_is_sent_again()
    {
        _sentBeers.Sent.Add(SentBeer.Send(Lucas.Id, Adrien.Id, SampleBeers.Blonde.Id, SentWord.Loved, Now.AddDays(-1)));
        var scan = new ScanId(Guid.CreateVersion7());

        var first = (ScanResult.Collected)await ScanAsync(CanCode, scan: scan);
        var again = (ScanResult.Collected)await ScanAsync(CanCode, scan: scan);

        first.SentBy.Should().ContainSingle().Which.Member.Username.Should().Be(Lucas.Username);
        again.SentBy.Should().Equal(first.SentBy);
        _sentBeers.Sent.Should().OnlyContain(sent => sent.TastedAt == Now);
    }

    [Fact]
    public async Task Says_nothing_of_the_sending_for_another_format()
    {
        await CollectAsync(CanCode);
        _sentBeers.Sent.Add(SentBeer.Send(Lucas.Id, Adrien.Id, SampleBeers.Blonde.Id, SentWord.Loved, Now));

        (await CollectAsync(BottleCode)).SentBy.Should().BeEmpty();

        _sentBeers.Sent.Should().OnlyContain(sent => sent.TastedAt == null);
    }

    [Fact]
    public async Task Leaves_a_beer_out_once_the_limit_is_reached()
    {
        ReachTheLimit();

        (await ScanAsync(CanCode)).Should().Be(new ScanResult.LimitReached(
            new ScannedBeer(SampleBeers.Blonde, BeerFormat.Can33, 33),
            TimeSpan.FromMinutes(10)));

        _collections.IsEmpty.Should().BeTrue();
    }

    [Fact]
    public async Task Leaves_a_new_format_out_once_the_limit_is_reached()
    {
        await CollectAsync(CanCode);
        ReachTheLimit();

        (await ScanAsync(BottleCode)).Should().BeOfType<ScanResult.LimitReached>();

        _collections.Stored!.Formats.Should().ContainSingle();
    }

    [Fact]
    public async Task Still_recognizes_a_beer_already_there_once_the_limit_is_reached()
    {
        var scan = new ScanId(Guid.CreateVersion7());
        await ScanAsync(CanCode, scan: scan);
        ReachTheLimit();

        (await CollectAsync(CanCode)).Outcome.Should().Be(ScanOutcome.AlreadyOwned);
        (await ScanAsync(CanCode, scan: scan)).Should().BeOfType<ScanResult.Collected>()
            .Which.Outcome.Should().Be(ScanOutcome.NewBeer);
    }

    [Fact]
    public async Task Does_not_ask_for_a_format_that_the_limit_would_refuse()
    {
        ReachTheLimit();

        (await ScanAsync(UnsortedCode)).Should().Be(new ScanResult.LimitReached(
            new ScannedBeer(SampleBeers.Blonde, Format: null, VolumeCentiliters: null),
            TimeSpan.FromMinutes(10)));
    }

    [Fact]
    public async Task Says_nothing_of_a_beer_to_find_once_the_limit_is_reached()
    {
        _claims.Claimed = SampleBeers.Blonde with { Id = new BeerId(Guid.CreateVersion7()) };
        _catalog.WrittenAhead.Add(_claims.Claimed.Id);
        ReachTheLimit();

        var silent = new ScanResult.LimitReached(Scanned: null, TimeSpan.FromMinutes(10));
        (await ScanAsync(CanCode)).Should().Be(silent);
        (await ScanAsync(UnsortedCode)).Should().Be(silent);
    }

    [Fact]
    public async Task Asks_for_the_format_of_a_beer_already_there_once_the_limit_is_reached()
    {
        await CollectAsync(CanCode);
        ReachTheLimit();

        (await ScanAsync(UnsortedCode)).Should().BeOfType<ScanResult.FormatNeeded>();
        (await CollectAsync(UnsortedCode, BeerFormat.Can33)).Outcome.Should().Be(ScanOutcome.AlreadyOwned);
    }

    [Fact]
    public async Task Does_not_open_the_photo_of_an_unknown_code_once_the_limit_is_reached()
    {
        ReachTheLimit();

        (await ScanAsync(UnknownCode)).Should().Be(
            new ScanResult.LimitReached(Scanned: null, TimeSpan.FromMinutes(10)));
        (await ScanAsync(PackCode)).Should().Be(new ScanResult.Pack());
    }

    [Fact]
    public async Task Holds_the_limit_when_other_scans_arrive_at_the_same_time()
    {
        _collections.BeforeScanSaved = ReachTheLimit;

        (await ScanAsync(CanCode)).Should().BeOfType<ScanResult.LimitReached>();

        _collections.IsEmpty.Should().BeTrue();
    }

    [Fact]
    public async Task Sets_no_limit_to_the_admin()
    {
        _admins.Emails.Add(Adrien.EmailHash);
        ReachTheLimit();

        (await CollectAsync(CanCode)).Outcome.Should().Be(ScanOutcome.NewBeer);
    }

    [Fact]
    public async Task Saves_the_opinion_with_the_beer()
    {
        var opinion = OpinionOf(4.5m);

        var collected = await JudgeAsync(CanCode, opinion);

        (collected.Beer.Rating, collected.Beer.IsLiked, collected.Beer.Taste)
            .Should().Be((opinion.Rating, true, opinion.Taste));
    }

    [Fact]
    public async Task Saves_the_opinion_with_a_new_format()
    {
        await JudgeAsync(CanCode, OpinionOf(2m));

        var collected = await JudgeAsync(BottleCode, OpinionOf(4m));

        collected.Outcome.Should().Be(ScanOutcome.NewFormat);
        collected.Beer.Rating.Should().Be(OpinionOf(4m).Rating);
    }

    [Fact]
    public async Task Keeps_the_opinion_when_a_new_format_comes_without_one()
    {
        await JudgeAsync(CanCode, OpinionOf(2m));

        (await CollectAsync(BottleCode)).Beer.Rating.Should().Be(OpinionOf(2m).Rating);
    }

    [Fact]
    public async Task Saves_the_opinion_even_when_the_format_was_added_meanwhile()
    {
        await CollectAsync(CanCode);

        var collected = await JudgeAsync(CanCode, OpinionOf(3m));

        collected.Outcome.Should().Be(ScanOutcome.AlreadyOwned);
        _collections.Stored!.Rating.Should().Be(OpinionOf(3m).Rating);
    }

    [Fact]
    public async Task Does_not_lose_the_opinion_when_the_beer_changes_at_the_same_time()
    {
        await CollectAsync(CanCode);
        var other = new BeerScan(new ScanId(Guid.CreateVersion7()), CanCode, BeerFormat.Can33, Now);
        _collections.SavedMeanwhile = CollectedBeer.Uncap(Adrien.Id, SampleBeers.Blonde.Id, other);

        await JudgeAsync(CanCode, OpinionOf(3m));

        _collections.Stored!.Rating.Should().Be(OpinionOf(3m).Rating);
    }

    private static Opinion OpinionOf(decimal stars)
    {
        Rating.TryCreate(stars, out var rating).Should().BeTrue();
        Intensity.TryCreate(4, out var bitter).Should().BeTrue();
        return new Opinion(rating, IsLiked: true, new Taste { Bitter = bitter });
    }

    private void ReachTheLimit() => _collections.OtherAdditions.AddRange(Enumerable.Repeat(Now, 15));

    private async Task<ScanResult.Collected> CollectAsync(Gtin code, BeerFormat? chosen = null) =>
        (await ScanAsync(code, chosen)).Should().BeOfType<ScanResult.Collected>().Subject;

    private async Task<ScanResult.Collected> JudgeAsync(Gtin code, Opinion opinion) =>
        (await ScanAsync(code, opinion: opinion)).Should().BeOfType<ScanResult.Collected>().Subject;

    private Task<ScanResult> ScanAsync(
        Gtin code,
        BeerFormat? chosen = null,
        ScanId? scan = null,
        Opinion? opinion = null)
    {
        var time = new FixedTime(Now);
        var limit = new NewBeerLimit(_collections, _accounts, _admins, time);
        return new RecordScan(
            _catalog,
            _collections,
            new ReadCode(_catalog, _claims, _catalog, new InMemoryExtras(), limit),
            limit,
            _sentBeers.AnnounceTasting(_accounts, new(), time),
            time).ExecuteAsync(
            new ScanRequest(Adrien.Id, scan ?? new ScanId(Guid.CreateVersion7()), code, chosen, opinion),
            TestContext.Current.CancellationToken);
    }
}
