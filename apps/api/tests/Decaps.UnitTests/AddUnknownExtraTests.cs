using AwesomeAssertions;
using Decaps.Application.Additions;
using Decaps.Application.Extras;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class AddUnknownExtraTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 29, 20, 0, 0, TimeSpan.Zero);
    private static readonly MemberId Adrien = new(Guid.CreateVersion7());
    private static readonly Gtin NewCode = SampleCodes.Of("02000000000015");

    private readonly InMemoryExtras _extras = new();
    private readonly InMemoryCatalog _catalog = new();
    private readonly InMemoryPhotoStore _photos = new();

    [Fact]
    public async Task Creates_the_can_and_puts_it_on_the_shelf()
    {
        var added = (await AddAsync(NewCode)).Should().BeOfType<ExtraAdditionResult.Added>().Which.Extra;

        added.Extra.Should().BeEquivalentTo(new
        {
            Name = BeerText.Of(NameOf("Turbo Mouette Citron")),
            Family = ExtraFamily.EnergyDrink,
            Format = BeerFormat.SlimCan25,
        });
        _extras.Collected.Should().ContainSingle().Which.Should().Be(added.Collected);
    }

    [Fact]
    public async Task Keeps_what_the_member_sent_for_the_check()
    {
        await AddAsync(NewCode);

        var (addition, extra) = _extras.Added.Should().ContainSingle().Subject;
        addition.Should().BeEquivalentTo(new
        {
            MemberId = (MemberId?)Adrien,
            Gtin = NewCode,
            ExtraId = (ExtraId?)extra.Id,
            Name = NameOf("Turbo Mouette Citron"),
            Status = ReviewStatus.ToCheck,
            AddedAt = Now,
        });
        _photos.Photos.Should().ContainKey(addition.Photo!.Value);
    }

    [Fact]
    public async Task Collects_a_can_that_someone_else_added_first()
    {
        var added = (await AddAsync(InMemoryExtras.GullCode)).Should().BeOfType<ExtraAdditionResult.Added>().Which.Extra;

        added.Extra.Should().Be(InMemoryExtras.Gull);
        _extras.Added.Should().BeEmpty();
        _photos.Photos.Should().BeEmpty();
        _extras.Collected.Should().ContainSingle();
    }

    [Fact]
    public async Task Files_the_photo_under_the_can_that_we_wrote_ahead()
    {
        _extras.IsGullToFind = true;

        var added = (await AddAsync(InMemoryExtras.GullCode)).Should().BeOfType<ExtraAdditionResult.Added>().Which.Extra;

        added.Extra.Should().Be(InMemoryExtras.Gull);
        _extras.Added.Should().BeEmpty();
        var found = _extras.Found.Should().ContainSingle().Subject;
        (found.ExtraId, found.Name).Should().Be((InMemoryExtras.Gull.Id, NameOf("Turbo Mouette Citron")));
        _photos.Photos.Should().ContainKey(found.Photo!.Value);
        _extras.Collected.Should().ContainSingle().Which.ExtraId.Should().Be(InMemoryExtras.Gull.Id);
    }

    [Fact]
    public async Task Collects_a_can_written_ahead_that_someone_else_found_at_the_same_time()
    {
        _extras.IsGullToFind = true;
        _extras.Outcome = AdditionOutcome.CodeTaken;

        (await AddAsync(InMemoryExtras.GullCode)).Should().BeOfType<ExtraAdditionResult.Added>();

        _photos.Photos.Should().BeEmpty();
        _extras.Collected.Should().ContainSingle();
    }

    [Fact]
    public async Task Refuses_a_blocked_member_who_finds_a_can_written_ahead()
    {
        _extras.IsGullToFind = true;
        _catalog.Blocked = Adrien;

        (await AddAsync(InMemoryExtras.GullCode)).Should().Be(new ExtraAdditionResult.Blocked());

        NothingIsKept();
    }

    [Fact]
    public async Task Leaves_the_opinion_of_a_can_already_on_the_shelf()
    {
        var kept = CollectedExtra.Add(Adrien, InMemoryExtras.Gull.Id, new ExtraOpinion(Rating: null, IsLiked: true), Now);
        _extras.Collected.Add(kept);

        await AddAsync(InMemoryExtras.GullCode);

        _extras.Collected.Should().Equal(kept);
    }

    [Fact]
    public async Task Refuses_a_blocked_member()
    {
        _catalog.Blocked = Adrien;

        (await AddAsync(NewCode)).Should().Be(new ExtraAdditionResult.Blocked());

        NothingIsKept();
    }

    [Fact]
    public async Task Counts_the_beers_added_the_same_day()
    {
        foreach (var _ in Enumerable.Range(0, AdditionLimit.Daily))
        {
            var submission = new Submission(Adrien, NewCode, BeerFormat.Can50, PhotoName.Generate(), Now);
            _catalog.Add(Addition.OfNewCode(submission, SampleBeers.Blonde.Id));
        }

        (await AddAsync(NewCode)).Should().Be(new ExtraAdditionResult.TooManyAdditions());

        NothingIsKept();
    }

    [Theory]
    [InlineData(AdditionOutcome.TooMany, typeof(ExtraAdditionResult.TooManyAdditions))]
    [InlineData(AdditionOutcome.CodeTaken, typeof(ExtraAdditionResult.CodeOfABeer))]
    public async Task Erases_the_photo_of_a_can_refused_at_the_last_moment(AdditionOutcome outcome, Type expected)
    {
        _extras.Outcome = outcome;

        (await AddAsync(NewCode)).Should().BeOfType(expected);

        NothingIsKept();
    }

    [Fact]
    public async Task Announces_the_photo_of_a_can_before_it_is_kept()
    {
        await AddAsync(NewCode);

        _catalog.AnnouncedPhotos.Should().BeEquivalentTo(_photos.Photos.Keys).And.ContainSingle();
    }

    private static BeerName NameOf(string typed) =>
        BeerName.TryCreate(typed, out var name) ? name : throw new ArgumentException(typed, nameof(typed));

    private Task<ExtraAdditionResult> AddAsync(Gtin code)
    {
        Photo.TryCreate(SamplePhotos.Jpeg(1200, 1600), out var photo).Should().BeTrue();
        var label = new ExtraLabel(NameOf("Turbo Mouette Citron"), BeerFormat.SlimCan25);
        return new AddUnknownExtra(_extras, _extras, _catalog, _photos, new FixedTime(Now))
            .ExecuteAsync(new UnknownExtra(Adrien, code, label, photo!), TestContext.Current.CancellationToken);
    }

    private void NothingIsKept()
    {
        _extras.Added.Should().BeEmpty();
        _extras.Found.Should().BeEmpty();
        _extras.Collected.Should().BeEmpty();
        _photos.Photos.Should().BeEmpty();
    }
}
