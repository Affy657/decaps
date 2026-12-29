using System.Text.Json;
using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Series;
using Decaps.Infrastructure.Persistence;
using Decaps.Seed;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class CatalogSeederTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string Blonde = "la-factice-blonde";
    private const string Ipa = "houblon-fictif-ipa";
    private const string BlondeCode = "02000000000015";
    private const string IpaCode = "02000000000022";
    private const string OrdinaryCode = "00000000000017";
    private const string OtherOrdinaryCode = "00000000000024";

    private readonly DirectoryInfo _folder = Directory.CreateTempSubdirectory("decaps-catalog-");

    public async ValueTask InitializeAsync() => await ClearAsync();

    public ValueTask DisposeAsync()
    {
        _folder.Delete(recursive: true);
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Loads_the_beers_and_codes_of_the_catalog()
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);

        var summary = await SyncAsync();

        summary.Should().Be(new CatalogSyncSummary(1, 1));
        (await BeerNamesAsync()).Should().Equal("La Factice Blonde");
        (await CodesAsync()).Should().Equal(BlondeCode);
    }

    [Fact]
    public async Task Loads_the_example_catalog_of_the_repository()
    {
        var folder = Path.Combine(AppContext.BaseDirectory, "catalogue");

        var summary = await SyncFolderAsync(folder);

        summary.Beers.Should().BePositive();
        (await BeerColorsAsync()).Should().BeEquivalentTo(Enum.GetValues<BeerColor>());
        (await CodesAsync()).Should().HaveCount(summary.Codes);
        (await InventedCodesAsync()).Should().HaveCount(
            summary.Codes,
            "an invented beer must never answer to the code of a real product");
    }

    [Fact]
    public async Task Tells_who_brews_the_beers_of_the_example_catalog_and_their_story()
    {
        await SyncFolderAsync(Path.Combine(AppContext.BaseDirectory, "catalogue"));

        var infos = await InfosAsync();
        infos.Should().Contain(info => info.BreweryId != null && info.Story != null);
        (await BreweriesAsync()).Should().Contain(brewery => brewery.Story != null);
    }

    [Fact]
    public async Task Corrects_the_brewery_and_the_story_of_a_beer_in_place()
    {
        var (first, second) = (BreweryLine("canular", "Brasserie du Canular"), BreweryLine("pipeau", "Brasserie Pipeau"));
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde", brewery: "canular", story: "Old")], [], [first, second]);
        await SyncAsync();

        await WriteCatalog(
            [BeerLine(Blonde, "La Factice Blonde", brewery: "pipeau", story: "New")],
            [],
            [first, BreweryLine("pipeau", "Brasserie du Pipeau", "Newer")]);
        await SyncAsync();

        var pipeau = (await BreweriesAsync()).Single(brewery => brewery.Name == "Brasserie du Pipeau");
        pipeau.Story!.English.Value.Should().Be("Newer");
        var info = (await InfosAsync()).Should().ContainSingle().Which;
        info.BreweryId.Should().Be(pipeau.Id);
        info.Story!.French.Value.Should().Be("New");
    }

    [Fact]
    public async Task Loads_the_series_of_the_example_catalog()
    {
        await SyncFolderAsync(Path.Combine(AppContext.BaseDirectory, "catalogue"));

        (await SeriesAsync()).Should().NotBeEmpty().And.OnlyContain(series => series.Beers.Count >= 2);
    }

    [Fact]
    public async Task Corrects_a_series_in_place()
    {
        object[] beers = [BeerLine(Blonde, "La Factice Blonde"), BeerLine(Ipa, "Houblon Fictif IPA")];
        await WriteCatalog(beers, []);
        await WriteSeries("Old", "brand", Blonde, Ipa);
        await SyncAsync();

        await WriteSeries("New", "region", Ipa, Blonde);
        await SyncAsync();

        var series = (await SeriesAsync()).Should().ContainSingle().Which;
        series.Title.French.Value.Should().Be("New");
        series.Category.Should().Be(SeriesCategory.Region);
        series.Beers.OrderBy(beer => beer.Place).Select(beer => beer.BeerId)
            .Should().Equal(await BeerIdOfAsync("Houblon Fictif IPA"), await BeerIdOfAsync("La Factice Blonde"));
    }

    [Theory]
    [InlineData("Title", "unknown", "Unknown beer: unknown")]
    [InlineData("Title", Blonde, "Invalid series: the-pair")]
    [InlineData(" ", Ipa, "Invalid series: the-pair")]
    public async Task Names_the_line_of_a_wrong_series(string title, string second, string message)
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde"), BeerLine(Ipa, "Houblon Fictif IPA")], []);
        await WriteSeries(title, "brand", Blonde, second);
        var sync = () => SyncAsync();

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage(message);
    }

    [Theory]
    [InlineData("unknown", "Story", "Brasserie", "Unknown brewery: unknown")]
    [InlineData("canular", " ", "Brasserie", $"Invalid story: {Blonde}")]
    [InlineData("canular", "Story", " ", "Invalid brewery: canular")]
    public async Task Names_the_line_of_a_wrong_brewery_or_story(string brewery, string story, string name, string message)
    {
        await WriteCatalog(
            [BeerLine(Blonde, "La Factice Blonde", brewery: brewery, story: story)],
            [],
            [BreweryLine("canular", name)]);
        var sync = () => SyncAsync();

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage(message);
        (await BeerNamesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Reads_the_style_the_format_and_the_volume_as_codes()
    {
        await WriteCatalog(
            [BeerLine(Blonde, "La Factice Blonde", style: "paleAle")],
            [CodeLine(BlondeCode, Blonde, "stubbyBottle33", 35.5m)]);

        await SyncAsync();

        var scanned = await ScannedBeerAsync(BlondeCode);
        scanned!.Beer.Style.Should().Be(BeerStyle.PaleAle);
        scanned.Format.Should().Be(BeerFormat.StubbyBottle33);
        scanned.VolumeCentiliters.Should().Be(35.5m);
    }

    [Fact]
    public async Task Loads_a_pack_without_its_beer()
    {
        await WriteCatalog([], [new { gtin = BlondeCode, pack = true }]);

        await SyncAsync();

        (await CodesAsync()).Should().Equal(BlondeCode);
        (await ScannedBeerAsync(BlondeCode)).Should().BeNull();
    }

    [Fact]
    public async Task Refuses_a_pack_with_a_format()
    {
        await WriteCatalog([], [new { gtin = BlondeCode, pack = true, format = "can33" }]);
        var sync = () => SyncAsync();

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage($"A pack has no format: {BlondeCode}");
    }

    [Fact]
    public async Task Refuses_a_code_that_is_neither_a_beer_nor_a_pack()
    {
        await WriteCatalog([], [new { gtin = BlondeCode, format = "can33" }]);
        var sync = () => SyncAsync();

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage($"Code without a beer: {BlondeCode}");
    }

    [Fact]
    public async Task Updates_a_beer_in_place()
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde corrected")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        (await BeerNamesAsync()).Should().Equal("La Factice Blonde corrected");
    }

    [Fact]
    public async Task Leaves_the_photo_of_a_beer_that_it_updates()
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();
        var photo = await database.PhotographAsync((await BeerIdsAsync()).Single());

        await SyncAsync();

        (await ScannedBeerAsync(BlondeCode))!.Beer.MainPhoto.Should().Be(photo);
    }

    [Fact]
    public async Task Keeps_a_beer_that_left_the_catalog()
    {
        await WriteCatalog(
            [BeerLine(Blonde, "La Factice Blonde"), BeerLine(Ipa, "Houblon Fictif IPA")],
            [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        (await BeerNamesAsync()).Should().Equal("Houblon Fictif IPA", "La Factice Blonde");
    }

    [Fact]
    public async Task Keeps_a_code_that_left_the_catalog()
    {
        await WriteCatalog(
            [BeerLine(Blonde, "La Factice Blonde")],
            [CodeLine(BlondeCode, Blonde), CodeLine(IpaCode, Blonde)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        (await CodesAsync()).Should().Equal(BlondeCode, IpaCode);
    }

    [Fact]
    public async Task Gives_a_beer_the_same_neutral_identifier_at_each_load()
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);

        await SyncAsync();
        await ClearAsync();
        await SyncAsync();

        (await BeerIdsAsync()).Should().Equal(new BeerId(new Guid("79948386-c6d0-84de-a72b-813b0bf9e233")));
    }

    [Theory]
    [InlineData(BlondeCode)]
    [InlineData(OrdinaryCode, IpaCode)]
    public async Task Refuses_the_invented_beers_in_production(params string[] codes)
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [.. codes.Select(code => CodeLine(code, Blonde))]);
        var sync = () => SyncAsync(CatalogTarget.Production);

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage($"Invented beer refused in production: {codes[^1]}");
        (await BeerNamesAsync()).Should().BeEmpty();
        (await CodesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Adds_to_production_without_changing_what_is_there()
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(OrdinaryCode, Blonde)]);
        await SyncAsync(CatalogTarget.Production);

        await WriteCatalog(
            [BeerLine(Blonde, "New name"), BeerLine(Ipa, "Houblon Fictif IPA")],
            [CodeLine(OrdinaryCode, Ipa), CodeLine(OtherOrdinaryCode, Ipa)]);
        await SyncAsync(CatalogTarget.Production);

        (await BeerNamesAsync()).Should().Equal("Houblon Fictif IPA", "La Factice Blonde");
        (await CodesAsync()).Should().Equal(OrdinaryCode, OtherOrdinaryCode);
        (await ScannedBeerAsync(OrdinaryCode))!.Beer.Name.Should().Be("La Factice Blonde");
    }

    [Fact]
    public async Task Leaves_the_database_untouched_when_a_line_is_invalid()
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Blonde, "New name")], [CodeLine("not-a-code", Blonde)]);
        var sync = () => SyncAsync();

        await sync.Should().ThrowAsync<InvalidDataException>();
        (await BeerNamesAsync()).Should().Equal("La Factice Blonde");
        (await CodesAsync()).Should().Equal(BlondeCode);
    }

    [Fact]
    public async Task Leaves_the_database_untouched_when_a_code_has_no_beer()
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Blonde, "New name")], [CodeLine(BlondeCode, "unknown-beer")]);
        var sync = () => SyncAsync();

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage("Unknown beer: unknown-beer");
        (await BeerNamesAsync()).Should().Equal("La Factice Blonde");
        (await CodesAsync()).Should().Equal(BlondeCode);
    }

    [Theory]
    [InlineData("purple", "lager", "can33", "*$[0].color*")]
    [InlineData("blonde", "Lambic", "can33", "*$[0].style*")]
    [InlineData("blonde", "lager", "barrel", "*$[0].format*")]
    [InlineData("blonde", "lager", "1", "*$[0].format*")]
    public async Task Points_at_the_value_it_does_not_know(string color, string style, string format, string message)
    {
        await WriteCatalog(
            [BeerLine(Blonde, "La Factice Blonde", color, style)],
            [CodeLine(BlondeCode, Blonde, format)]);
        var sync = () => SyncAsync();

        await sync.Should().ThrowAsync<JsonException>().WithMessage(message);
        (await BeerNamesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Names_the_file_that_is_empty()
    {
        await WriteCatalog(null, []);
        var sync = () => SyncAsync();

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage("Empty catalog file: *beers.json");
    }

    private static object BreweryLine(string id, string name, string? story = null) => new
    {
        id,
        name,
        country = "be",
        story = StoryLine(story),
    };

    private static object? StoryLine(string? story) => story is null ? null : new { french = story, english = story };

    private static object BeerLine(
        string id,
        string name,
        string color = "blonde",
        string? style = "lager",
        string? brewery = null,
        string? story = null) => new
        {
            id,
            name,
            brand = "Brand",
            variant = "Variant",
            style,
            color,
            alcoholByVolume = 5.5m,
            brewery,
            story = StoryLine(story),
        };

    private static object CodeLine(
        string gtin,
        string beer,
        string format = "bottle33",
        decimal volumeCentiliters = 33m) => new
        {
            gtin,
            beer,
            format,
            volumeCentiliters,
        };

    private async Task WriteCatalog(object[]? beers, object[] codes, object[]? breweries = null)
    {
        await File.WriteAllTextAsync(
            Path.Combine(_folder.FullName, "breweries.json"),
            JsonSerializer.Serialize(breweries ?? []),
            TestContext.Current.CancellationToken);
        await File.WriteAllTextAsync(
            Path.Combine(_folder.FullName, "beers.json"),
            JsonSerializer.Serialize(beers),
            TestContext.Current.CancellationToken);
        await File.WriteAllTextAsync(
            Path.Combine(_folder.FullName, "codes.json"),
            JsonSerializer.Serialize(codes),
            TestContext.Current.CancellationToken);
    }

    private Task WriteSeries(string title, string category, params string[] beers) => File.WriteAllTextAsync(
        Path.Combine(_folder.FullName, "series.json"),
        JsonSerializer.Serialize(new[] { new { id = "the-pair", category, title = StoryLine(title), beers } }),
        TestContext.Current.CancellationToken);

    private Task<CatalogSyncSummary> SyncAsync(CatalogTarget target = CatalogTarget.Development) =>
        SyncFolderAsync(_folder.FullName, target);

    private async Task<CatalogSyncSummary> SyncFolderAsync(
        string folder,
        CatalogTarget target = CatalogTarget.Development)
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        return await CatalogSeeder.SyncAsync(context, folder, target, TestContext.Current.CancellationToken);
    }

    private async Task ClearAsync()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.CollectedBeers.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
        await context.BeerCodes.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
        await context.Series.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
        await context.Beers.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
        await context.Breweries.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
    }

    private async Task<List<string>> BeerNamesAsync()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        return await context.Beers
            .OrderBy(beer => beer.Name)
            .Select(beer => beer.Name)
            .ToListAsync(TestContext.Current.CancellationToken);
    }

    private Task<List<Brewery>> BreweriesAsync() => database.InDatabaseAsync(context =>
        context.Breweries.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken));

    private Task<List<BeerSeries>> SeriesAsync() => database.InDatabaseAsync(context =>
        context.Series.AsNoTracking().Include(series => series.Beers).ToListAsync(TestContext.Current.CancellationToken));

    private Task<BeerId> BeerIdOfAsync(string name) => database.InDatabaseAsync(context => context.Beers
        .Where(beer => beer.Name == name)
        .Select(beer => beer.Id)
        .SingleAsync(TestContext.Current.CancellationToken));

    private Task<List<BeerInfo>> InfosAsync() => database.InDatabaseAsync(context =>
        context.BeerInfos.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken));

    private async Task<List<BeerColor?>> BeerColorsAsync()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        return await context.Beers
            .Select(beer => beer.Color)
            .Distinct()
            .ToListAsync(TestContext.Current.CancellationToken);
    }

    private async Task<List<string>> CodesAsync()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        var codes = await context.BeerCodes.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken);
        return [.. codes.Select(code => code.Gtin.Value).Order(StringComparer.Ordinal)];
    }

    private async Task<List<Gtin>> InventedCodesAsync()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        var codes = await context.BeerCodes.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken);
        return [.. codes.Select(code => code.Gtin).Where(gtin => gtin.IsInvented)];
    }

    private async Task<List<BeerId>> BeerIdsAsync()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        return await context.Beers.Select(beer => beer.Id).ToListAsync(TestContext.Current.CancellationToken);
    }

    private async Task<ScannedBeer?> ScannedBeerAsync(string code)
    {
        Gtin.TryCreate(code, out var gtin);
        using var scope = database.CreateScope();
        var catalog = scope.ServiceProvider.GetRequiredService<IBeerCatalog>();
        var match = await catalog.FindByCodeAsync(gtin, TestContext.Current.CancellationToken);
        return match is { Code: var known, Beer: { } beer }
            ? new ScannedBeer(beer, known.Format, known.VolumeCentiliters)
            : null;
    }
}
