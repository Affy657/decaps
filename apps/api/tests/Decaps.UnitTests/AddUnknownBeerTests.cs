using AwesomeAssertions;
using Decaps.Application.Additions;
using Decaps.Application.Collections;
using Decaps.Application.Extras;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class AddUnknownBeerTests
{
    private static readonly Member Member = SampleMembers.Of("Adrien", new EmailHash("hash of adrien"));
    private static readonly MemberId Adrien = Member.Id;
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);
    private static readonly Gtin NewCode = SampleCodes.Of("02000000000015");
    private static readonly Gtin PackCode = SampleCodes.Of("02000000000046");

    private readonly InMemoryCatalog _catalog = new();
    private readonly InMemoryClaims _corrections = new();
    private readonly InMemoryExtras _extras = new();
    private readonly InMemoryPhotoStore _photos = new();
    private readonly InMemoryCollections _collections;

    public AddUnknownBeerTests()
    {
        _catalog.Add(SampleBeers.Blonde);
        _catalog.Add(BeerCode.OfPack(PackCode, beer: null));
        _collections = new InMemoryCollections(_catalog);
    }

    [Fact]
    public async Task Creates_the_beer_and_adds_it_to_the_collection()
    {
        var collected = await CollectAsync(RequestOf(Named("Canular Cerise")));

        collected.Outcome.Should().Be(ScanOutcome.NewBeer);
        collected.Format.Should().Be(BeerFormat.Bottle33);
        collected.Beer.Beer.Should().BeEquivalentTo(
            new { Name = "Canular Cerise", Brand = (string?)null, Variant = (string?)null, Color = (BeerColor?)null });
    }

    [Fact]
    public async Task Keeps_what_the_member_sent_for_the_check()
    {
        var request = RequestOf(Named("Canular Cerise"));

        var collected = await CollectAsync(request);

        var addition = _catalog.Additions.Should().ContainSingle().Subject;
        addition.Should().BeEquivalentTo(new
        {
            MemberId = (MemberId?)Adrien,
            Gtin = NewCode,
            BeerId = (BeerId?)collected.Beer.Beer.Id,
            Name = (BeerName?)NameOf("Canular Cerise"),
            Format = BeerFormat.Bottle33,
            Status = ReviewStatus.ToCheck,
            AddedAt = Now,
        });
        _photos.Photos[addition.Photo!.Value].Should().Be(request.Photo);
    }

    [Fact]
    public async Task Writes_on_the_beer_what_the_member_read_on_the_label()
    {
        var label = BeerLabel.TryCreate("Cerise", "4.5", "Lille")!;

        var collected = await CollectAsync(RequestOf(new BeerChoice.Named(NameOf("Canular Cerise"), label)));

        collected.Beer.Beer.Should().BeEquivalentTo(new { Variant = "Cerise", AlcoholByVolume = 4.5m });
        _catalog.Additions.Should().ContainSingle().Which.Origin.Should().Be(label.Origin);
    }

    [Fact]
    public async Task Links_the_code_to_a_beer_already_known()
    {
        var collected = await CollectAsync(RequestOf(new BeerChoice.Known(SampleBeers.Blonde.Id)));

        collected.Beer.Beer.Should().Be(SampleBeers.Blonde);
        _catalog.Additions.Should().ContainSingle().Which.Name.Should().BeNull();
    }

    [Fact]
    public async Task Files_a_beer_written_ahead_where_the_catalog_expects_it()
    {
        WriteAhead(BeerFormat.Can50);

        var collected = await CollectAsync(RequestOf(new BeerChoice.Named(NameOf("Factice"), LabelOf("Blonde"))));

        collected.Outcome.Should().Be(ScanOutcome.NewBeer);
        collected.Beer.Beer.Should().Be(SampleBeers.Blonde);
        collected.Format.Should().Be(BeerFormat.Bottle33);
    }

    [Fact]
    public async Task Keeps_the_photo_and_the_typed_name_of_a_beer_written_ahead_for_the_check()
    {
        WriteAhead(BeerFormat.Can50);
        var request = RequestOf(new BeerChoice.Named(NameOf("Factice"), LabelOf("Blonde")));

        await CollectAsync(request);

        var addition = _catalog.Additions.Should().ContainSingle().Subject;
        addition.Should().BeEquivalentTo(new
        {
            Kind = AdditionKind.Photo,
            BeerId = (BeerId?)SampleBeers.Blonde.Id,
            Name = (BeerName?)null,
            Status = ReviewStatus.ToCheck,
        });
        addition.TypedName!.Value.Value.Should().Be("Factice Blonde");
        _photos.Photos[addition.Photo!.Value].Should().Be(request.Photo);
    }

    [Fact]
    public async Task Takes_the_chosen_format_when_the_code_written_ahead_has_none()
    {
        WriteAhead(format: null);

        (await CollectAsync(RequestOf(Named("Factice")))).Format.Should().Be(BeerFormat.Bottle33);
    }

    [Theory]
    [InlineData("7.5", null, true)]
    [InlineData("7.5", 5.0, true)]
    [InlineData("5", 5.0, false)]
    [InlineData(null, 5.0, false)]
    public async Task Suggests_the_strength_of_the_label_when_the_catalog_has_another(
        string? typed,
        double? known,
        bool isSuggested)
    {
        var beer = SampleBeers.Blonde with { Id = new BeerId(Guid.CreateVersion7()), AlcoholByVolume = (decimal?)known };
        _catalog.Add(beer);
        WriteAhead(BeerFormat.Can50, beer);

        await CollectAsync(RequestOf(new BeerChoice.Named(NameOf("Factice"), LabelOf(variant: null, typed))));

        _corrections.Suggested.Should().BeEquivalentTo(isSuggested
            ? [(Adrien, beer.Id, BeerCorrection.TryCreate(BeerField.AlcoholByVolume, typed)!)]
            : Array.Empty<(MemberId, BeerId, BeerCorrection)>());
    }

    [Fact]
    public async Task Keeps_the_beer_written_ahead_when_the_member_picks_one_of_the_catalog()
    {
        var expected = SampleBeers.Blonde with { Id = new BeerId(Guid.CreateVersion7()), Name = "Postiche Lune" };
        _catalog.Add(expected);
        WriteAhead(BeerFormat.Can50, expected);

        var collected = await CollectAsync(RequestOf(new BeerChoice.Known(SampleBeers.Blonde.Id)));

        collected.Beer.Beer.Should().Be(expected);
        _catalog.Additions.Should().ContainSingle().Which.TypedName!.Value.Value.Should().Be(SampleBeers.Blonde.Name);
    }

    [Fact]
    public async Task Keeps_the_name_alone_when_the_version_makes_it_too_long()
    {
        WriteAhead(BeerFormat.Can50);
        var name = new string('A', BeerName.MaximumLength);

        await CollectAsync(RequestOf(new BeerChoice.Named(NameOf(name), LabelOf(new string('B', BeerName.MaximumLength)))));

        _catalog.Additions.Should().ContainSingle().Which.TypedName!.Value.Value.Should().Be(name);
    }

    [Fact]
    public async Task Leaves_the_beer_to_the_one_who_found_it_a_moment_before()
    {
        WriteAhead(BeerFormat.Can50);
        _catalog.BeforeAdding = () => _catalog.WrittenAhead.Clear();

        var collected = await CollectAsync(RequestOf(new BeerChoice.Named(NameOf("Factice"), LabelOf(variant: null, "7.5"))));

        (collected.Beer.Beer, collected.Format).Should().Be((SampleBeers.Blonde, BeerFormat.Can50));
        _corrections.Suggested.Should().BeEmpty();
        NothingIsKept();
    }

    [Fact]
    public async Task Refuses_a_beer_written_ahead_to_a_blocked_member()
    {
        _catalog.Blocked = Adrien;
        WriteAhead(BeerFormat.Can50);

        (await AddAsync(RequestOf(Named("Factice")))).Should().Be(new AdditionResult.Blocked());

        NothingIsKept();
    }

    [Fact]
    public async Task Refuses_to_link_a_code_to_a_beer_that_does_not_exist()
    {
        var result = await AddAsync(RequestOf(new BeerChoice.Known(new BeerId(Guid.CreateVersion7()))));

        result.Should().Be(new AdditionResult.UnknownBeer());
        NothingIsKept();
    }

    [Fact]
    public async Task Gives_the_same_answer_when_the_beer_is_sent_again()
    {
        var request = RequestOf(Named("Canular Cerise"));
        var first = await CollectAsync(request);

        var second = await CollectAsync(request);

        second.Should().BeEquivalentTo(first);
        _catalog.Additions.Should().ContainSingle();
        _photos.Photos.Should().ContainSingle();
    }

    [Fact]
    public async Task Keeps_nothing_once_the_limit_of_scans_is_reached()
    {
        _collections.OtherAdditions.AddRange(Enumerable.Repeat(Now, 15));

        var result = await AddAsync(RequestOf(Named("Canular Cerise")));

        result.Should().Be(new AdditionResult.Scanned(
            new ScanResult.LimitReached(Scanned: null, TimeSpan.FromMinutes(10))));
        NothingIsKept();
    }

    [Fact]
    public async Task Follows_the_catalog_when_the_code_is_a_pack()
    {
        var result = await AddAsync(RequestOf(Named("Canular Cerise"), PackCode));

        result.Should().Be(new AdditionResult.Scanned(new ScanResult.Pack()));
        NothingIsKept();
    }

    [Fact]
    public async Task Follows_the_member_who_added_the_same_code_a_moment_before()
    {
        _catalog.BeforeAdding = () => _catalog.Add(BeerCode.Of(NewCode, SampleBeers.Blonde.Id, BeerFormat.Can50, 50));

        var collected = await CollectAsync(RequestOf(Named("Canular Cerise")));

        collected.Beer.Beer.Should().Be(SampleBeers.Blonde);
        collected.Format.Should().Be(BeerFormat.Can50);
        NothingIsKept();
    }

    [Fact]
    public async Task Finishes_the_addition_when_the_phone_leaves_before_the_answer()
    {
        using var phone = new CancellationTokenSource();
        _catalog.BeforeAdding = phone.Cancel;

        await AddAsync(RequestOf(Named("Canular Cerise")), phone.Token);

        _photos.Photos.Should().ContainKey(_catalog.Additions.Should().ContainSingle().Subject.Photo!.Value);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Keeps_the_photo_of_the_back_for_the_check(bool isWrittenAhead)
    {
        if (isWrittenAhead)
        {
            WriteAhead(BeerFormat.Can50);
        }

        var request = RequestOf(Named("Canular Cerise")) with { BackPhoto = PhotoOf(900, 1600) };

        await CollectAsync(request);

        var addition = _catalog.Additions.Should().ContainSingle().Subject;
        _photos.Photos[addition.Photo!.Value].Should().Be(request.Photo);
        _photos.Photos[addition.BackPhoto!.Value].Should().Be(request.BackPhoto);
        _catalog.AnnouncedPhotos.Should().BeEquivalentTo([addition.Photo.Value, addition.BackPhoto.Value]);
    }

    [Fact]
    public async Task Has_no_photo_of_the_back_when_the_member_skipped_it()
    {
        await CollectAsync(RequestOf(Named("Canular Cerise")));

        _catalog.Additions.Should().ContainSingle().Which.BackPhoto.Should().BeNull();
    }

    [Fact]
    public async Task Erases_both_photos_of_an_addition_that_is_not_kept()
    {
        _catalog.BeforeAdding = () => _catalog.Add(BeerCode.Of(NewCode, SampleBeers.Blonde.Id, BeerFormat.Can50, 50));

        await CollectAsync(RequestOf(Named("Canular Cerise")) with { BackPhoto = PhotoOf(900, 1600) });

        NothingIsKept();
    }

    [Fact]
    public async Task Stores_no_photo_of_the_back_of_a_can_that_is_not_a_beer()
    {
        _extras.IsGullToFind = true;

        await AddAsync(RequestOf(Named("Turbo Mouette"), InMemoryExtras.GullCode) with { BackPhoto = PhotoOf(900, 1600) });

        _photos.Photos.Should().ContainSingle();
    }

    [Fact]
    public async Task Leaves_no_photo_that_the_night_would_forget_when_the_addition_fails()
    {
        _catalog.BeforeAdding = () => throw new TimeoutException();

        await FluentActions.Awaiting(() => AddAsync(RequestOf(Named("Canular Cerise")))).Should().ThrowAsync<TimeoutException>();

        _catalog.AnnouncedPhotos.Should().BeEquivalentTo(_photos.Photos.Keys).And.ContainSingle();
    }

    [Fact]
    public async Task Erases_the_useless_photo_even_when_the_phone_leaves()
    {
        using var phone = new CancellationTokenSource();
        _catalog.BeforeAdding = () =>
        {
            _catalog.Add(BeerCode.Of(NewCode, SampleBeers.Blonde.Id, BeerFormat.Can50, 50));
            phone.Cancel();
        };

        await AddAsync(RequestOf(Named("Canular Cerise")), phone.Token);

        NothingIsKept();
    }

    [Fact]
    public async Task Stops_when_another_phone_of_the_member_reaches_the_limit_a_moment_before()
    {
        _catalog.BeforeAdding = () =>
        {
            _catalog.BeforeAdding = null;
            FillTheDay(Adrien, Now);
        };

        var result = await AddAsync(RequestOf(Named("Canular Cerise")));

        result.Should().Be(new AdditionResult.TooManyAdditions());
        _photos.Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Stops_after_thirty_additions_in_a_day()
    {
        FillTheDay(Adrien, Now.AddDays(-1).AddSeconds(1));

        var result = await AddAsync(RequestOf(Named("Canular Cerise")));

        result.Should().Be(new AdditionResult.TooManyAdditions());
        _photos.Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_the_additions_of_a_blocked_member()
    {
        _catalog.Blocked = Adrien;

        var result = await AddAsync(RequestOf(Named("Canular Cerise")));

        result.Should().Be(new AdditionResult.Blocked());
        NothingIsKept();
    }

    [Fact]
    public async Task Still_records_a_known_code_for_a_blocked_member()
    {
        _catalog.Blocked = Adrien;
        _catalog.Add(BeerCode.Of(NewCode, SampleBeers.Blonde.Id, BeerFormat.Can50, 50));

        (await CollectAsync(RequestOf(Named("Canular Cerise")))).Beer.Beer.Should().Be(SampleBeers.Blonde);
    }

    [Fact]
    public async Task Counts_neither_the_day_before_nor_the_other_members()
    {
        FillTheDay(Adrien, Now.AddDays(-1));
        FillTheDay(new MemberId(Guid.CreateVersion7()), Now);

        (await CollectAsync(RequestOf(Named("Canular Cerise")))).Outcome.Should().Be(ScanOutcome.NewBeer);
    }

    [Fact]
    public async Task Files_a_can_written_ahead_even_when_the_member_says_that_it_is_a_beer()
    {
        _extras.IsGullToFind = true;

        var added = (await AddAsync(RequestOf(Named("Turbo Mouette"), InMemoryExtras.GullCode)))
            .Should().BeOfType<AdditionResult.Scanned>().Which.Scan.Should().BeOfType<ScanResult.NotABeer>().Subject.Extra;

        added.Extra.Should().Be(InMemoryExtras.Gull);
        _extras.Found.Should().ContainSingle().Which.Name.Should().Be(NameOf("Turbo Mouette"));
        _extras.Collected.Should().ContainSingle();
        _catalog.Additions.Should().BeEmpty();
        (await _collections.ReadAsync(Adrien, TestContext.Current.CancellationToken)).Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Names_a_can_written_ahead_after_the_beer_that_the_member_picked()
    {
        _extras.IsGullToFind = true;

        await AddAsync(RequestOf(new BeerChoice.Known(SampleBeers.Blonde.Id), InMemoryExtras.GullCode));

        _extras.Found.Should().ContainSingle().Which.Name.Value.Should().Be(SampleBeers.Blonde.Name);
    }

    [Fact]
    public async Task Refuses_a_can_written_ahead_under_a_beer_that_does_not_exist()
    {
        _extras.IsGullToFind = true;
        var gone = new BeerChoice.Known(new BeerId(Guid.CreateVersion7()));

        (await AddAsync(RequestOf(gone, InMemoryExtras.GullCode))).Should().Be(new AdditionResult.UnknownBeer());

        _extras.Found.Should().BeEmpty();
    }

    [Theory]
    [InlineData(true, typeof(AdditionResult.Blocked))]
    [InlineData(false, typeof(AdditionResult.TooManyAdditions))]
    public async Task Holds_a_can_written_ahead_to_the_rules_of_the_additions(bool isBlocked, Type expected)
    {
        _extras.IsGullToFind = true;
        _catalog.Blocked = isBlocked ? Adrien : null;
        FillTheDay(Adrien, Now);

        (await AddAsync(RequestOf(Named("Turbo Mouette"), InMemoryExtras.GullCode))).Should().BeOfType(expected);

        _extras.Found.Should().BeEmpty();
    }

    private static BeerName NameOf(string typed) =>
        BeerName.TryCreate(typed, out var name) ? name : throw new ArgumentException(typed, nameof(typed));

    private static BeerLabel LabelOf(string? variant, string? strength = null) =>
        BeerLabel.TryCreate(variant, strength, origin: null)!;

    private void WriteAhead(BeerFormat? format, Beer? beer = null)
    {
        var expected = (beer ?? SampleBeers.Blonde).Id;
        _catalog.Add(BeerCode.Of(NewCode, expected, format, volumeCentiliters: null));
        _catalog.WrittenAhead.Add(expected);
    }

    private static BeerChoice.Named Named(string typed) => new(NameOf(typed), BeerLabel.Blank);

    private static AdditionRequest RequestOf(BeerChoice beer, Gtin? code = null) => new(
        Adrien,
        new ScanId(Guid.CreateVersion7()),
        code ?? NewCode,
        BeerFormat.Bottle33,
        beer,
        PhotoOf(1200, 1600));

    private static Photo PhotoOf(int width, int height)
    {
        Photo.TryCreate(SamplePhotos.Jpeg(width, height), out var photo).Should().BeTrue();
        return photo!;
    }

    private void NothingIsKept()
    {
        _catalog.Additions.Should().BeEmpty();
        _photos.Photos.Should().BeEmpty();
    }

    private void FillTheDay(MemberId member, DateTimeOffset at)
    {
        foreach (var _ in Enumerable.Range(0, AdditionLimit.Daily))
        {
            var code = SampleCodes.Next();
            var submission = new Submission(member, code, BeerFormat.Can33, PhotoName.Generate(), at);
            _catalog.Add(Addition.OfNewCode(submission, SampleBeers.Blonde.Id));
        }
    }

    private async Task<ScanResult.Collected> CollectAsync(AdditionRequest request) =>
        (await AddAsync(request)).Should().BeOfType<AdditionResult.Scanned>()
            .Which.Scan.Should().BeOfType<ScanResult.Collected>().Subject;

    private Task<AdditionResult> AddAsync(AdditionRequest request, CancellationToken? cancellationToken = null)
    {
        var time = new FixedTime(Now);
        var announceTasting = new InMemorySentBeers(SampleBeers.Blonde).AnnounceTasting(new(), new(), time);
        var accounts = new InMemoryAccounts { Members = { Member } };
        var limit = new NewBeerLimit(_collections, accounts, new KnownAdmins(), time);
        var readCode = new ReadCode(_catalog, _corrections, _catalog, _extras, limit);
        var recordScan = new RecordScan(_catalog, _collections, readCode, limit, announceTasting, time);
        var addUnknownExtra = new AddUnknownExtra(_extras, _extras, _catalog, _photos, time);
        return new AddUnknownBeer(recordScan, addUnknownExtra, _catalog, _catalog, _corrections, _photos, time)
            .ExecuteAsync(request, cancellationToken ?? TestContext.Current.CancellationToken);
    }
}
