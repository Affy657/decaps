using System.Text.Json;
using AwesomeAssertions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Seed;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class CatalogBatchTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IDisposable
{
    private static readonly object Told = new { french = "Un pari perdu.", english = "A lost bet." };

    private readonly DirectoryInfo _folder = Directory.CreateTempSubdirectory("decaps-batch-");

    public void Dispose() => _folder.Delete(recursive: true);

    [Fact]
    public async Task Downloads_what_the_members_added_with_its_photo_and_the_catalog()
    {
        var addition = await AddNewBeerAsync("Canular Cerise");
        var photographed = await api.AddBeerAsync();
        await api.PhotographAsync(photographed);

        var summary = await FetchAsync(_folder.FullName);

        using var queue = await ReadQueueAsync();
        var queued = Find(queue, "additions", addition.Id.Value);
        queued.GetProperty("kind").GetString().Should().Be("newBeer");
        queued.GetProperty("typedName").GetString().Should().Be("Canular Cerise");
        queued.GetProperty("origin").GetString().Should().Be("Lille");
        queued.GetProperty("beer").GetGuid().Should().Be(addition.BeerId!.Value.Value);
        queued.GetProperty("gtin").GetString().Should().Be(addition.Gtin.Value);
        queued.GetProperty("format").GetString().Should().Be("can50");
        (await File.ReadAllBytesAsync(
            Path.Combine(_folder.FullName, queued.GetProperty("photo").GetString()!),
            TestContext.Current.CancellationToken)).Should().Equal(SamplePhotos.Jpeg(1200, 1600));
        (await File.ReadAllBytesAsync(
            Path.Combine(_folder.FullName, queued.GetProperty("backPhoto").GetString()!),
            TestContext.Current.CancellationToken)).Should().Equal(SamplePhotos.LossyWebp(900, 1600));
        Find(queue, "beers", photographed.Value).GetProperty("photographedFormats").EnumerateArray().Select(format => format.GetString())
            .Should().Equal("can50");
        var known = Find(queue, "beers", PostgresApiFixture.Blonde.Value);
        known.GetProperty("photographedFormats").GetArrayLength().Should().Be(0);
        known.GetProperty("codes").EnumerateArray().Select(code => code.GetProperty("gtin").GetString())
            .Should().Contain(PostgresApiFixture.CanCode);
        summary.Should().Contain("additions to check");
    }

    [Fact]
    public async Task Downloads_the_format_of_the_code_once_it_is_corrected()
    {
        var addition = await AddNewBeerAsync("Canular Cerise");
        await api.InDatabaseAsync(context => context.BeerCodes
            .Where(code => code.Gtin == addition.Gtin)
            .ExecuteUpdateAsync(
                update => update.SetProperty(code => code.Format, BeerFormat.Bottle33),
                TestContext.Current.CancellationToken));

        await FetchAsync(_folder.FullName);

        using var queue = await ReadQueueAsync();
        Find(queue, "additions", addition.Id.Value).GetProperty("format").GetString().Should().Be("bottle33");
    }

    [Fact]
    public async Task Never_writes_who_added_a_beer()
    {
        await AddNewBeerAsync("Canular Cerise");

        await FetchAsync(_folder.FullName);

        (await File.ReadAllTextAsync(Path.Combine(_folder.FullName, "queue.json"), TestContext.Current.CancellationToken))
            .Should().NotContain("member");
    }

    [Fact]
    public async Task Publishes_the_entries_the_photos_and_the_decisions()
    {
        var added = await AddNewBeerAsync("canular");
        var duplicate = await AddNewBeerAsync("La Factice blonde");
        var unwanted = await AddNewBeerAsync("My shoe");
        var newCode = await AddNewCodeAsync(added.BeerId!.Value);
        var beer = added.BeerId.Value;
        var brewery = Guid.CreateVersion7();
        await WritePhotosAsync();

        var summary = await PublishAsync(new
        {
            breweries = new[] { Described(brewery, "Brasserie du Canular") },
            beers = new[] { Completed(beer) },
            infos = new[] { new { beer = beer.Value, brewery, story = Told } },
            codes = new[] { new { gtin = added.Gtin.Value, beer = beer.Value, format = "bottle33", volumeCentiliters = 33 } },
            photos = new[] { new { beer = beer.Value, format = "bottle33", small = "small.webp", large = "large.webp" } },
            logos = Array.Empty<object>(),
            duplicates = new[] { new { beer = duplicate.BeerId!.Value.Value, kept = beer.Value } },
            approved = new[] { newCode.Id.Value, added.Id.Value },
            rejected = new[] { unwanted.Id.Value },
            retakes = new[] { new { beer = beer.Value, format = "can50" } },
        });

        summary.Should().Be("1 breweries saved, 1 beers completed, 1 infos told, 1 photos published, 0 logos published, "
            + "1 duplicates merged, 2 additions approved, 1 rejected, 1 photos to take again");
        var stored = (await api.FindBeerAsync(beer))!;
        stored.Name.Should().Be("Canular Cerise");
        stored.Color.Should().Be(BeerColor.Red);
        api.Photos.Photos.Keys.Should().Contain(stored.PhotoOf(BeerFormat.Bottle33)!.Value.InCatalog(PhotoSize.Small));
        (await api.FindBeerAsync(duplicate.BeerId.Value)).Should().BeNull();
        (await api.FindBeerAsync(unwanted.BeerId!.Value)).Should().BeNull();
        (await api.FindCodeAsync(added.Gtin)).Should().Be(BeerCode.Of(added.Gtin, beer, BeerFormat.Bottle33, 33));
        (await FindInfoAsync(beer)).Should().Be(new BeerInfo
        {
            BeerId = beer,
            BreweryId = new BreweryId(brewery),
            Story = Story.Tell("Un pari perdu.", "A lost bet."),
        });
        (await StatusAsync(added, newCode, duplicate, unwanted)).Should().Equal(
            ReviewStatus.Approved,
            ReviewStatus.Approved,
            ReviewStatus.Approved,
            ReviewStatus.Rejected);
    }

    [Fact]
    public async Task Publishes_the_logo_of_a_brewery_and_erases_the_former_one()
    {
        var brewery = Guid.CreateVersion7();
        await WriteAsync("former.webp", SamplePhotos.LossyWebp(400, 400));
        await WriteAsync("logo.webp", SamplePhotos.LosslessWebp(400, 400));

        await PublishAsync(Decisions(
            breweries: [Described(brewery, $"Brasserie {brewery}")],
            logos: [new { brewery, file = "former.webp" }]));
        var former = await FindLogoAsync(brewery);
        var summary = await PublishAsync(Decisions(logos: [new { brewery, file = "logo.webp" }]));
        var logo = await FindLogoAsync(brewery);

        summary.Should().Contain("1 logos published");
        api.Photos.Photos[logo!.Value.OfLogo()].Content.ToArray().Should().Equal(SamplePhotos.LosslessWebp(400, 400));
        api.Photos.Photos.Should().NotContainKey(former!.Value.OfLogo());
    }

    [Fact]
    public async Task Tells_which_former_logo_it_could_not_erase()
    {
        var brewery = Guid.CreateVersion7();
        await WriteAsync("logo.webp", SamplePhotos.LossyWebp(400, 400));
        await PublishAsync(Decisions(
            breweries: [Described(brewery, $"Brasserie {brewery}")],
            logos: [new { brewery, file = "logo.webp" }]));
        var former = (await FindLogoAsync(brewery))!.Value;
        api.Photos.Unreachable = former.OfLogo();

        var summary = await PublishAsync(Decisions(logos: [new { brewery, file = "logo.webp" }]));
        api.Photos.Unreachable = null;

        summary.Should().EndWith($", logos left to erase: {former.OfLogo().Value}");
        (await FindLogoAsync(brewery)).Should().NotBe(former);
    }

    [Fact]
    public async Task Only_keeps_the_last_logo_of_a_brewery_named_twice()
    {
        var brewery = Guid.CreateVersion7();
        await WriteAsync("logo.webp", SamplePhotos.LossyWebp(400, 400));
        var before = StoredLogos();

        await PublishAsync(Decisions(
            breweries: [Described(brewery, $"Brasserie {brewery}")],
            logos: [new { brewery, file = "logo.webp" }, new { brewery, file = "logo.webp" }]));

        StoredLogos().Except(before).Should().Equal((await FindLogoAsync(brewery))!.Value.OfLogo());
    }

    [Fact]
    public async Task Publishes_no_logo_for_an_unknown_brewery_nor_one_of_another_size()
    {
        await WritePhotosAsync();
        await WriteAsync("logo.webp", SamplePhotos.LossyWebp(400, 400));
        var unknown = Guid.CreateVersion7();
        var before = StoredLogos();

        var lost = () => PublishAsync(Decisions(logos: [new { brewery = unknown, file = "logo.webp" }]));
        var small = () => PublishAsync(Decisions(logos: [new { brewery = unknown, file = "small.webp" }]));

        await lost.Should().ThrowAsync<InvalidDataException>().WithMessage($"Nothing published, NotFound: {unknown}");
        await small.Should().ThrowAsync<InvalidDataException>().WithMessage("Expected a logo 400 px on each side*: small.webp");
        StoredLogos().Should().BeEquivalentTo(before);
    }

    [Fact]
    public async Task Tells_the_members_whose_beers_are_published()
    {
        using var phone = new FakeDevice();
        var name = $"Lucas{Guid.CreateVersion7():N}"[..20];
        using var lucas = await api.CreateMemberClientAsync(name: name);
        await phone.RegisterAsync(lucas);
        var added = await AddNewBeerAsync("Canular Cerise", await FindMemberAsync(name));
        var duplicate = await AddNewBeerAsync("La Factice blonde", added.MemberId);

        await PublishAsync(Decisions(
            approved: [added.Id.Value],
            duplicates: [new { beer = duplicate.BeerId!.Value.Value, kept = PostgresApiFixture.Blonde.Value }]));

        phone.ShownBy(api.Push).Should().ContainSingle()
            .Which.GetProperty("title").GetString().Should().Be("2 de tes ajouts sont validés, merci");
    }

    [Fact]
    public async Task Changes_nothing_when_one_line_cannot_be_applied()
    {
        var added = await AddNewBeerAsync("canular");
        var missing = Guid.CreateVersion7();
        var brewery = Guid.CreateVersion7();
        var publish = () => PublishAsync(new
        {
            breweries = new[] { Described(brewery, $"Brasserie {brewery}") },
            beers = new[] { Completed(added.BeerId!.Value) },
            infos = Array.Empty<object>(),
            codes = Array.Empty<object>(),
            photos = Array.Empty<object>(),
            logos = Array.Empty<object>(),
            duplicates = Array.Empty<object>(),
            approved = new[] { added.Id.Value },
            rejected = new[] { missing },
            retakes = Array.Empty<object>(),
        });

        await publish.Should().ThrowAsync<InvalidDataException>().WithMessage($"Nothing published, NotFound: {missing}");

        (await api.FindBeerAsync(added.BeerId!.Value))!.Name.Should().Be("canular");
        (await FindBreweryAsync(brewery)).Should().BeNull();
        (await StatusAsync(added)).Should().Equal(ReviewStatus.ToCheck);
    }

    [Fact]
    public async Task Approves_a_code_added_to_a_duplicate_once_it_has_moved()
    {
        var duplicate = await AddNewBeerAsync("La Factice blonde");
        var newCode = await AddNewCodeAsync(duplicate.BeerId!.Value);

        await PublishAsync(Decisions(
            approved: [newCode.Id.Value],
            duplicates: [new { beer = duplicate.BeerId.Value.Value, kept = PostgresApiFixture.Blonde.Value }]));

        (await StatusAsync(newCode)).Should().Equal(ReviewStatus.Approved);
        (await api.FindCodeAsync(newCode.Gtin))!.BeerId.Should().Be(PostgresApiFixture.Blonde);
    }

    [Fact]
    public async Task Refuses_to_approve_as_a_new_beer_what_is_a_duplicate()
    {
        var duplicate = await AddNewBeerAsync("La Factice blonde");
        var publish = () => PublishAsync(Decisions(
            approved: [duplicate.Id.Value],
            duplicates: [new { beer = duplicate.BeerId!.Value.Value, kept = PostgresApiFixture.Blonde.Value }]));

        await publish.Should().ThrowAsync<InvalidDataException>()
            .WithMessage($"Nothing published, approved as a new beer and merged: {duplicate.Id.Value}");

        (await StatusAsync(duplicate)).Should().Equal(ReviewStatus.ToCheck);
    }

    [Fact]
    public async Task Never_merges_a_beer_into_itself()
    {
        var beer = await api.AddBeerAsync();
        var publish = () => PublishAsync(Decisions(duplicates: [new { beer = beer.Value, kept = beer.Value }]));

        await publish.Should().ThrowAsync<InvalidDataException>().WithMessage($"Nothing published, NotFound: {beer.Value}");

        (await api.FindBeerAsync(beer)).Should().NotBeNull();
    }

    [Theory]
    [InlineData("../small.webp")]
    [InlineData("/tmp/small.webp")]
    public async Task Only_reads_the_photos_of_its_folder(string small)
    {
        await WritePhotosAsync();
        var publish = () => PublishAsync(Decisions(
            photos: [new { beer = PostgresApiFixture.Blonde.Value, format = "can50", small, large = "large.webp" }]));

        await publish.Should().ThrowAsync<InvalidDataException>().WithMessage($"Not a file of the batch: {small}");
    }

    [Theory]
    [InlineData("", "02000000000015", "large.webp", "Invalid beer: ")]
    [InlineData("Canular", "123", "large.webp", "Invalid code: 123")]
    [InlineData("Canular", "02000000000015", "small.webp", "Expected a photo*: small.webp, small.webp")]
    public async Task Points_at_the_line_that_is_wrong(string name, string gtin, string large, string message)
    {
        await WritePhotosAsync();
        var beer = PostgresApiFixture.Blonde.Value;
        var publish = () => PublishAsync(Decisions(
            beers: [new { id = beer, name, brand = "Canular", variant = "Cerise", style = (string?)null, color = "red", alcoholByVolume = 5 }],
            codes: [new { gtin, beer, format = "can50", volumeCentiliters = 50 }],
            photos: [new { beer, format = "can50", small = "small.webp", large }]));

        await publish.Should().ThrowAsync<InvalidDataException>().WithMessage(message);
    }

    [Fact]
    public async Task Downloads_the_breweries_and_what_is_told_about_each_beer()
    {
        var brewery = Guid.CreateVersion7();
        var beer = await api.AddBeerAsync();
        var silent = await api.AddBeerAsync();
        await PublishAsync(Decisions(
            breweries: [Described(brewery, $"Brasserie {brewery}")],
            infos: [new { beer = beer.Value, brewery, story = Told }]));

        await FetchAsync(_folder.FullName);

        using var queue = await ReadQueueAsync();
        var known = Find(queue, "breweries", brewery);
        known.GetProperty("country").GetString().Should().Be("be");
        known.GetProperty("foundedIn").GetInt32().Should().Be(1897);
        known.GetProperty("story").GetProperty("french").GetString().Should().Be("Un pari perdu.");
        var told = Find(queue, "beers", beer.Value);
        told.GetProperty("brewery").GetGuid().Should().Be(brewery);
        told.GetProperty("story").GetProperty("english").GetString().Should().Be("A lost bet.");
        var untold = Find(queue, "beers", silent.Value);
        untold.GetProperty("brewery").ValueKind.Should().Be(JsonValueKind.Null);
        untold.GetProperty("story").ValueKind.Should().Be(JsonValueKind.Null);
    }

    [Fact]
    public async Task Refuses_two_breweries_of_the_same_name()
    {
        var name = $"Brasserie {Guid.CreateVersion7()}";
        var second = Guid.CreateVersion7();
        var publish = () => PublishAsync(Decisions(
            breweries: [Described(Guid.CreateVersion7(), name), Described(second, name.ToUpperInvariant())]));

        await publish.Should().ThrowAsync<InvalidDataException>().WithMessage($"Nothing published, NameTaken: {second}");
    }

    [Fact]
    public async Task Refuses_the_info_of_an_unknown_brewery()
    {
        var beer = PostgresApiFixture.Blonde.Value;
        var publish = () => PublishAsync(Decisions(
            infos: [new { beer, brewery = Guid.CreateVersion7(), story = Told }]));

        await publish.Should().ThrowAsync<InvalidDataException>().WithMessage($"Nothing published, NotFound: {beer}");
    }

    [Fact]
    public async Task Refuses_a_brewery_or_a_story_that_makes_no_sense()
    {
        var beer = PostgresApiFixture.Blonde.Value;
        var nameless = () => PublishAsync(Decisions(breweries: [Described(Guid.CreateVersion7(), " ")]));
        var halfTold = () => PublishAsync(Decisions(
            infos: [new { beer, brewery = (Guid?)null, story = new { french = "Un pari perdu.", english = "" } }]));

        await nameless.Should().ThrowAsync<InvalidDataException>().WithMessage("Invalid brewery:  ");
        await halfTold.Should().ThrowAsync<InvalidDataException>().WithMessage($"Invalid story: {beer}");
    }

    [Fact]
    public async Task Asks_for_another_photo_of_a_beer()
    {
        var added = await AddNewBeerAsync("Canular Cerise");
        var beer = added.BeerId!.Value.Value;

        await PublishAsync(Decisions(approved: [added.Id.Value], retakes: [new { beer, format = "can50" }]));
        var unknown = () => PublishAsync(Decisions(retakes: [new { beer, format = "bottle75" }]));

        (await api.InDatabaseAsync(context => context.Additions
            .Where(addition => addition.Id == added.Id)
            .Select(addition => new { addition.Status, addition.IsPhotoToRetake })
            .SingleAsync(TestContext.Current.CancellationToken)))
            .Should().Be(new { Status = ReviewStatus.Approved, IsPhotoToRetake = true });
        await unknown.Should().ThrowAsync<InvalidDataException>().WithMessage($"Nothing published, NotFound: *{beer}*");
    }

    private static object Described(Guid id, string name) => new
    {
        id,
        name,
        country = "be",
        city = "Faussebourg",
        foundedIn = 1897,
        story = Told,
    };

    private static object Decisions(
        Guid[]? approved = null,
        object[]? duplicates = null,
        object[]? breweries = null,
        object[]? infos = null,
        object[]? logos = null,
        object[]? beers = null,
        object[]? codes = null,
        object[]? photos = null,
        object[]? retakes = null) => new
        {
            breweries = breweries ?? [],
            beers = beers ?? [],
            infos = infos ?? [],
            codes = codes ?? [],
            photos = photos ?? [],
            logos = logos ?? [],
            duplicates = duplicates ?? [],
            approved = approved ?? [],
            rejected = Array.Empty<Guid>(),
            retakes = retakes ?? [],
        };

    private static object Completed(BeerId beer) => new
    {
        id = beer.Value,
        name = "Canular Cerise",
        brand = "Canular",
        variant = "Cerise",
        style = "fruit",
        color = "red",
        alcoholByVolume = 4.5,
    };

    private static JsonElement Find(JsonDocument queue, string list, Guid id) =>
        queue.RootElement.GetProperty(list).EnumerateArray().Single(line => line.GetProperty("id").GetGuid() == id);

    private async Task WritePhotosAsync()
    {
        await WriteAsync("small.webp", SamplePhotos.ExtendedWebp(120, 320));
        await WriteAsync("large.webp", SamplePhotos.ExtendedWebp(360, 960));
    }

    private Task WriteAsync(string file, byte[] content) =>
        File.WriteAllBytesAsync(Path.Combine(_folder.FullName, file), content, TestContext.Current.CancellationToken);

    private async Task<JsonDocument> ReadQueueAsync() => JsonDocument.Parse(await File.ReadAllTextAsync(
        Path.Combine(_folder.FullName, "queue.json"),
        TestContext.Current.CancellationToken));

    private async Task<string> FetchAsync(string folder)
    {
        using var scope = api.CreateScope();
        return await ActivatorUtilities.CreateInstance<QueueDownload>(scope.ServiceProvider)
            .ExecuteAsync(folder, TestContext.Current.CancellationToken);
    }

    private async Task<string> PublishAsync(object publication)
    {
        await File.WriteAllTextAsync(
            Path.Combine(_folder.FullName, "publication.json"),
            JsonSerializer.Serialize(publication),
            TestContext.Current.CancellationToken);
        using var scope = api.CreateScope();
        return await ActivatorUtilities.CreateInstance<BatchPublication>(scope.ServiceProvider)
            .ExecuteAsync(_folder.FullName, TestContext.Current.CancellationToken);
    }

    private async Task<Addition> AddNewBeerAsync(string typed, MemberId? member = null)
    {
        BeerName.TryCreate(typed, out var name);
        BeerText.TryCreate("Lille", out var origin);
        var beer = new Beer { Id = new BeerId(Guid.CreateVersion7()), Name = typed };
        var submission = await SubmitAsync(member);
        var addition = Addition.OfNewBeer(submission, beer.Id, name, origin);
        await SaveAsync(beer, BeerCode.Of(submission.Code, beer.Id, submission.Format, null), addition);
        return addition;
    }

    private async Task<Addition> AddNewCodeAsync(BeerId beer)
    {
        var submission = await SubmitAsync();
        var addition = Addition.OfNewCode(submission, beer);
        await SaveAsync(BeerCode.Of(submission.Code, beer, submission.Format, null), addition);
        return addition;
    }

    private async Task<Submission> SubmitAsync(MemberId? member = null) => new(
        member ?? await api.JoinAsync(),
        SampleCodes.Next(),
        BeerFormat.Can50,
        api.Photos.Add(SamplePhotos.Jpeg(1200, 1600)),
        TimeProvider.System.GetUtcNow(),
        api.Photos.Add(SamplePhotos.LossyWebp(900, 1600)));

    private Task<int> SaveAsync(params object[] entities) => api.InDatabaseAsync(context =>
    {
        context.AddRange(entities);
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    private Task<MemberId> FindMemberAsync(string name)
    {
        Username.TryCreate(name, out var username);
        return api.InDatabaseAsync(context => context.Members
            .Where(member => member.Username == username)
            .Select(member => member.Id)
            .SingleAsync(TestContext.Current.CancellationToken));
    }

    private Task<BeerInfo?> FindInfoAsync(BeerId beer) => api.InDatabaseAsync(context =>
        context.BeerInfos.AsNoTracking().SingleOrDefaultAsync(info => info.BeerId == beer, TestContext.Current.CancellationToken));

    private Task<Brewery?> FindBreweryAsync(Guid id) => api.InDatabaseAsync(context =>
        context.Breweries.AsNoTracking().SingleOrDefaultAsync(brewery => brewery.Id == new BreweryId(id), TestContext.Current.CancellationToken));

    private List<PhotoName> StoredLogos() =>
        [.. api.Photos.Photos.Keys.Where(name => name.Value.StartsWith("logo-", StringComparison.Ordinal))];

    private async Task<PhotoName?> FindLogoAsync(Guid brewery) => (await FindBreweryAsync(brewery))!.Logo;

    private async Task<IEnumerable<ReviewStatus>> StatusAsync(params Addition[] additions)
    {
        var stored = await api.InDatabaseAsync(context =>
            context.Additions.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken));
        return additions.Select(addition => stored.Single(candidate => candidate.Id == addition.Id).Status);
    }
}
