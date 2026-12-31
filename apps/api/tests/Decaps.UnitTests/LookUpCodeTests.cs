using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Application.Extras;
using Decaps.Application.Friends;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Usage;
using Decaps.Tests;
using static Decaps.UnitTests.BlondeCodes;

namespace Decaps.UnitTests;

public sealed class LookUpCodeTests
{
    private static readonly Member Adrien = SampleMembers.Of("Adrien", new EmailHash("hash of adrien"));
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);
    private static readonly BeerAmongFriends Blonde = Among(SampleBeers.Blonde);

    private readonly InMemoryCatalog _catalog = BlondeCodes.Catalog();
    private readonly InMemoryClaims _claims = new();
    private readonly InMemoryCollectionStore _collections = new(SampleBeers.Blonde);
    private readonly InMemoryExtras _extras = new();
    private readonly InMemoryFriendBeers _friendBeers = new() { Beers = [Blonde] };
    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien } };
    private readonly KnownAdmins _admins = new();
    private readonly InMemoryUsage _usage = new();
    private readonly InMemorySentBeers _sentBeers = new(SampleBeers.Blonde, SampleMembers.Lucas);

    [Fact]
    public async Task Shows_a_beer_that_the_member_does_not_have_without_adding_it()
    {
        var shown = (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>().Subject;

        shown.Beer.Should().Be(Blonde);
        shown.Format.Should().Be(BeerFormat.Can33);
        shown.SentBy.Should().BeEmpty();
        _collections.IsEmpty.Should().BeTrue();
    }

    [Fact]
    public async Task Asks_for_a_beer_written_ahead_as_if_the_catalog_did_not_know_it()
    {
        _catalog.WrittenAhead.Add(SampleBeers.Blonde.Id);

        (await LookUpAsync(CanCode)).Should().Be(
            new ScanResult.UnknownCode(IsFirstAddition: true, WrittenAhead: SampleBeers.Blonde));
    }

    [Fact]
    public async Task Still_refuses_the_pack_of_a_beer_written_ahead()
    {
        _catalog.WrittenAhead.Add(SampleBeers.Blonde.Id);

        (await LookUpAsync(PackCode)).Should().Be(new ScanResult.Pack());
    }

    [Fact]
    public async Task Shows_the_whole_beer_even_when_it_is_hidden_elsewhere()
    {
        _friendBeers.Beers = [Blonde with { IsHidden = true }];

        var shown = (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>().Subject;

        shown.Beer.SeenBeer.Described.Should().Be(SampleBeers.Blonde);
    }

    [Fact]
    public async Task Tells_what_the_beer_would_bring_before_it_is_added()
    {
        var shown = (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>().Subject;

        shown.NewTraits.Should().Be(new BeerTraits(BeerColor.Blonde, null, "La Factice"));
        shown.EarnedExperience.Should().Be(20);
        shown.Collection.Progress.Experience.Should().Be(0);
    }

    [Fact]
    public async Task Tells_that_nobody_has_the_beer_before_it_is_added()
    {
        (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>().Which.IsDiscovery.Should().BeFalse();
        _collections.IsNeverSeen = true;

        var shown = (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>().Subject;

        shown.IsDiscovery.Should().BeTrue();
        shown.EarnedExperience.Should().Be(25);
    }

    [Fact]
    public async Task Tells_the_level_that_an_addition_leads_to()
    {
        var beer = (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>().Subject;
        beer.NextProgress.Should().Be(beer.Collection.Progress.After(20));
        beer.NextProgress.Level.Should().Be(1);

        Own(BeerFormat.Bottle75, BeerFormat.Bottle33, BeerFormat.Can50);

        var format = (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.OtherFormatOwned>().Subject;
        format.NextProgress.Experience.Should().Be(35);
        format.NextProgress.Level.Should().Be(2);
    }

    [Fact]
    public async Task Says_who_sent_the_beer_without_telling_them_that_it_was_tried()
    {
        _sentBeers.Sent.Add(
            SentBeer.Send(SampleMembers.Lucas.Id, Adrien.Id, SampleBeers.Blonde.Id, SentWord.Loved, Now.AddDays(-1)));

        (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>()
            .Which.SentBy.Should().ContainSingle().Which.Member.Username.Should().Be(SampleMembers.Lucas.Username);

        _sentBeers.Sent.Should().OnlyContain(sent => sent.TastedAt == null);
    }

    [Fact]
    public async Task Shows_a_beer_whose_format_is_not_known_yet()
    {
        (await LookUpAsync(UnsortedCode)).Should().BeOfType<ScanResult.NotOwned>().Which.Format.Should().BeNull();
    }

    [Fact]
    public async Task Says_that_the_member_has_this_format()
    {
        Own(BeerFormat.Can33);

        var result = (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.Collected>().Subject;

        result.Outcome.Should().Be(ScanOutcome.AlreadyOwned);
        result.Format.Should().Be(BeerFormat.Can33);
        result.IsFormatPicked.Should().BeFalse();
        result.EarnedExperience.Should().Be(0);
    }

    [Fact]
    public async Task Says_when_the_format_is_the_pick_of_the_member()
    {
        await _catalog.FillFormatAsync(UnsortedCode, BeerFormat.Can33, Adrien.Id, TestContext.Current.CancellationToken);
        Own(BeerFormat.Can33);

        (await PickAsync()).Should().BeTrue();
        _collections.IsBlocked = true;
        (await PickAsync()).Should().BeFalse();
    }

    [Theory]
    [InlineData("02000000000015", BeerFormat.Can33)]
    [InlineData("02000000000039", null)]
    public async Task Says_that_the_member_has_the_beer_in_another_format(string code, BeerFormat? format)
    {
        Own(BeerFormat.Bottle75);

        var result = (await LookUpAsync(SampleCodes.Of(code))).Should().BeOfType<ScanResult.OtherFormatOwned>().Subject;

        result.Format.Should().Be(format);
        result.Beer.Formats.Select(owned => owned.Format).Should().Equal(BeerFormat.Bottle75);
        result.Collection.Progress.Experience.Should().Be(20);
        _collections.Stored!.Formats.Should().ContainSingle();
    }

    [Fact]
    public async Task Believes_the_member_who_disputed_the_code()
    {
        var claimed = Among(SampleBeers.Blonde with { Id = new BeerId(Guid.CreateVersion7()) });
        _claims.Claimed = claimed.Beer;
        _friendBeers.Beers = [Blonde, claimed];

        (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>().Which.Beer.Should().Be(claimed);
    }

    [Fact]
    public async Task Does_not_know_a_code_whose_beer_just_left_the_catalog()
    {
        _friendBeers.Beers = [];

        (await LookUpAsync(CanCode)).Should().Be(new ScanResult.UnknownCode(IsFirstAddition: true));
    }

    [Fact]
    public async Task Refuses_a_pack_and_an_unknown_code()
    {
        (await LookUpAsync(PackCode)).Should().Be(new ScanResult.Pack());
        (await LookUpAsync(LonePackCode)).Should().Be(new ScanResult.Pack());
        (await LookUpAsync(UnknownCode)).Should().Be(new ScanResult.UnknownCode(IsFirstAddition: true));
    }

    [Fact]
    public async Task Says_when_the_member_already_added_to_the_catalog()
    {
        var submission = new Submission(Adrien.Id, UnknownCode, BeerFormat.Can33, PhotoName.Generate(), Now.AddMonths(-2));
        _catalog.Add(Addition.OfNewCode(submission, SampleBeers.Blonde.Id));

        (await LookUpAsync(UnknownCode)).Should().Be(new ScanResult.UnknownCode(IsFirstAddition: false));
    }

    [Fact]
    public async Task Refuses_an_unknown_code_before_its_photo_once_the_limit_is_reached()
    {
        ReachTheLimit();

        (await LookUpAsync(UnknownCode)).Should().Be(new ScanResult.LimitReached(Scanned: null, TimeSpan.FromMinutes(10)));
    }

    [Fact]
    public async Task Shows_an_unknown_code_to_an_admin_whatever_the_limit()
    {
        ReachTheLimit();
        _admins.Emails.Add(Adrien.EmailHash);

        (await LookUpAsync(UnknownCode)).Should().Be(new ScanResult.UnknownCode(IsFirstAddition: true));
    }

    [Fact]
    public async Task Still_shows_a_known_beer_once_the_limit_is_reached()
    {
        ReachTheLimit();

        (await LookUpAsync(CanCode)).Should().BeOfType<ScanResult.NotOwned>();
    }

    [Fact]
    public async Task Tells_a_can_that_is_not_a_beer_even_once_the_limit_is_reached()
    {
        ReachTheLimit();

        (await LookUpAsync(InMemoryExtras.GullCode)).Should().Be(
            new ScanResult.NotABeer(new ScannedExtra(InMemoryExtras.Gull, Collected: null)));
    }

    [Fact]
    public async Task Asks_for_a_can_written_ahead_as_if_the_catalog_did_not_know_it()
    {
        _extras.IsGullToFind = true;

        (await LookUpAsync(InMemoryExtras.GullCode)).Should().Be(
            new ScanResult.UnknownCode(IsFirstAddition: true, IsExtra: true));
    }

    [Fact]
    public async Task Says_since_when_the_member_has_a_can_that_is_not_a_beer()
    {
        var collected = CollectedExtra.Add(Adrien.Id, InMemoryExtras.Gull.Id, default, Now.AddDays(-3));
        _extras.Collected.Add(collected);

        (await LookUpAsync(InMemoryExtras.GullCode)).Should().Be(
            new ScanResult.NotABeer(new ScannedExtra(InMemoryExtras.Gull, collected)));
    }

    [Fact]
    public async Task Counts_every_scan_even_of_an_unknown_code()
    {
        await LookUpAsync(CanCode);
        await LookUpAsync(PackCode);
        await LookUpAsync(UnknownCode);

        _usage.Scans.Should().Equal(Enumerable.Repeat(Week.Of(Now), 3));
    }

    private void ReachTheLimit() => _collections.OtherAdditions.AddRange(Enumerable.Repeat(Now, 15));

    private void Own(BeerFormat format, params BeerFormat[] others)
    {
        _collections.Stored = CollectedBeer.Uncap(Adrien.Id, SampleBeers.Blonde.Id, ScanOf(format));
        foreach (var other in others)
        {
            _collections.Stored.Add(ScanOf(other));
        }
    }

    private static BeerScan ScanOf(BeerFormat format) => new(new ScanId(Guid.CreateVersion7()), CanCode, format, Now);

    private async Task<bool> PickAsync() =>
        (await LookUpAsync(UnsortedCode)).Should().BeOfType<ScanResult.Collected>().Subject.IsFormatPicked;

    private Task<ScanResult> LookUpAsync(Gtin code)
    {
        var limit = new NewBeerLimit(_collections, _accounts, _admins, new FixedTime(Now));
        return new LookUpCode(new ReadCode(_catalog, _claims, _catalog, _extras, limit), _collections, _friendBeers, _sentBeers, _usage, new FixedTime(Now))
            .ExecuteAsync(Adrien.Id, code, TestContext.Current.CancellationToken);
    }

    private static BeerAmongFriends Among(Beer beer) =>
        new(beer, Friends: [], new BeerTotals([]), IsChecked: true, IsToFind: false, IsHidden: false, TasteProfile: null, Info: null, Cheers: [], IsWished: false, CompletedBy: []);
}
