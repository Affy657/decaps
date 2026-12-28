using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class RecordScanTests
{
    private static readonly Member Taster = SampleMembers.Of("Adrien", new EmailHash("adrien"));
    private static readonly Member Lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));
    private static readonly MemberId Adrien = Taster.Id;
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);
    private static readonly Gtin CanCode = SampleCodes.Of("02000000000015");
    private static readonly Gtin BottleCode = SampleCodes.Of("02000000000022");
    private static readonly Gtin UnsortedCode = SampleCodes.Of("02000000000039");
    private static readonly Gtin PackCode = SampleCodes.Of("02000000000046");
    private static readonly Gtin LonePackCode = SampleCodes.Of("02000000000053");

    private readonly InMemoryCatalog _catalog = CatalogOfBlonde();
    private readonly InMemoryClaims _claims = new();
    private readonly InMemoryCollectionStore _collections = new(SampleBeers.Blonde);
    private readonly InMemorySentBeers _sentBeers = new(SampleBeers.Blonde, Lucas);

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
        (await ScanAsync(SampleCodes.Of("02000000009902"))).Should().Be(new ScanResult.UnknownCode());
    }

    [Fact]
    public async Task Adds_a_beer_once_when_two_scans_cross()
    {
        var other = new BeerScan(new ScanId(Guid.CreateVersion7()), BottleCode, BeerFormat.Bottle33, Now);
        _collections.SavedMeanwhile = CollectedBeer.Uncap(Adrien, SampleBeers.Blonde.Id, other);

        var collected = await CollectAsync(CanCode);

        collected.Outcome.Should().Be(ScanOutcome.NewFormat);
        collected.Beer.Formats.Select(format => format.Format).Should().Equal(BeerFormat.Bottle33, BeerFormat.Can33);
    }

    [Fact]
    public async Task Reads_the_catalog_again_when_the_beer_leaves_it_during_the_scan()
    {
        _collections.SavedMeanwhile = CollectedBeer.Uncap(
            Adrien,
            SampleBeers.Blonde.Id,
            new BeerScan(new ScanId(Guid.CreateVersion7()), BottleCode, BeerFormat.Bottle33, Now));
        _catalog.ReadsLeft = 1;

        (await ScanAsync(CanCode)).Should().Be(new ScanResult.UnknownCode());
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
        _sentBeers.Sent.Add(SentBeer.Send(Lucas.Id, Adrien, SampleBeers.Blonde.Id, SentWord.Loved, Now.AddDays(-1)));
        var scan = new ScanId(Guid.CreateVersion7());

        var first = (ScanResult.Collected)await ScanAsync(CanCode, scan: scan);
        var again = (ScanResult.Collected)await ScanAsync(CanCode, scan: scan);

        first.SentBy.Should().ContainSingle().Which.Username.Should().Be(Lucas.Username);
        again.SentBy.Should().Equal(first.SentBy);
        _sentBeers.Sent.Should().OnlyContain(sent => sent.TastedAt == Now);
    }

    [Fact]
    public async Task Says_nothing_of_the_sending_for_another_format()
    {
        await CollectAsync(CanCode);
        _sentBeers.Sent.Add(SentBeer.Send(Lucas.Id, Adrien, SampleBeers.Blonde.Id, SentWord.Loved, Now));

        (await CollectAsync(BottleCode)).SentBy.Should().BeEmpty();

        _sentBeers.Sent.Should().OnlyContain(sent => sent.TastedAt == null);
    }

    private async Task<ScanResult.Collected> CollectAsync(Gtin code, BeerFormat? chosen = null) =>
        (await ScanAsync(code, chosen)).Should().BeOfType<ScanResult.Collected>().Subject;

    private Task<ScanResult> ScanAsync(Gtin code, BeerFormat? chosen = null, ScanId? scan = null) =>
        new RecordScan(
            _catalog,
            _collections,
            _claims,
            _sentBeers.AnnounceTasting(new InMemoryAccounts { Members = { Taster, Lucas } }, new(), new FixedTime(Now)),
            new FixedTime(Now)).ExecuteAsync(
                new ScanRequest(Adrien, scan ?? new ScanId(Guid.CreateVersion7()), code, chosen),
                TestContext.Current.CancellationToken);

    private static InMemoryCatalog CatalogOfBlonde()
    {
        var catalog = new InMemoryCatalog();
        catalog.Add(SampleBeers.Blonde);
        catalog.Add(BeerCode.Of(CanCode, SampleBeers.Blonde.Id, BeerFormat.Can33, 33));
        catalog.Add(BeerCode.Of(BottleCode, SampleBeers.Blonde.Id, BeerFormat.Bottle33, 33));
        catalog.Add(BeerCode.Of(UnsortedCode, SampleBeers.Blonde.Id, format: null, volumeCentiliters: null));
        catalog.Add(BeerCode.OfPack(PackCode, SampleBeers.Blonde.Id));
        catalog.Add(BeerCode.OfPack(LonePackCode, beer: null));
        return catalog;
    }
}
