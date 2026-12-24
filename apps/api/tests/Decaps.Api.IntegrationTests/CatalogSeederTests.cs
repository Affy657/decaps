using System.Text.Json;
using AwesomeAssertions;
using Decaps.Domain.Beers;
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
    private const string InternalCodePrefix = "02";

    private readonly DirectoryInfo _folder = Directory.CreateTempSubdirectory("decaps-catalog-");

    public async ValueTask InitializeAsync()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.BeerCodes.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
        await context.Beers.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
    }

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
        (await CodesAsync()).Should().HaveCount(summary.Codes).And.OnlyContain(
            code => code.StartsWith(InternalCodePrefix, StringComparison.Ordinal),
            "an invented beer must never answer to the code of a real product");
    }

    [Theory]
    [InlineData("Lager", BeerStyle.Lager)]
    [InlineData("Garde", BeerStyle.Farmhouse)]
    [InlineData("Lambic", BeerStyle.Sour)]
    [InlineData("Aromatisée", BeerStyle.Fruit)]
    [InlineData("Brune", null)]
    [InlineData("Sans alcool", null)]
    public async Task Turns_the_style_of_the_catalog_into_a_code(string style, BeerStyle? expected)
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde", style: style)], [CodeLine(BlondeCode, Blonde)]);

        await SyncAsync();

        (await BeerStyleAsync()).Should().Be(expected);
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
    public async Task Removes_a_code_that_left_the_catalog()
    {
        await WriteCatalog(
            [BeerLine(Blonde, "La Factice Blonde")],
            [CodeLine(BlondeCode, Blonde), CodeLine(IpaCode, Blonde)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        (await CodesAsync()).Should().Equal(BlondeCode);
    }

    [Fact]
    public async Task Leaves_the_database_untouched_when_a_line_is_invalid()
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde")], [CodeLine(BlondeCode, Blonde)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Blonde, "New name")], [CodeLine("not-a-code", Blonde)]);
        var sync = SyncAsync;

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
        var sync = SyncAsync;

        await sync.Should().ThrowAsync<DbUpdateException>();
        (await BeerNamesAsync()).Should().Equal("La Factice Blonde");
        (await CodesAsync()).Should().Equal(BlondeCode);
    }

    [Theory]
    [InlineData("purple", "longneck", "Lager", "Unknown beer color: purple")]
    [InlineData("blonde", "barrel", "Lager", "Unknown container: barrel")]
    [InlineData("blonde", "longneck", "Unheard of", "Unknown beer style: Unheard of")]
    public async Task Names_the_value_it_does_not_know(string color, string container, string style, string message)
    {
        await WriteCatalog([BeerLine(Blonde, "La Factice Blonde", color, container, style)], []);
        var sync = SyncAsync;

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage(message);
        (await BeerNamesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Names_the_file_that_is_empty()
    {
        await WriteCatalog(null, []);
        var sync = SyncAsync;

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage("Empty catalog file: *bieres.json");
    }

    private static object BeerLine(
        string id,
        string name,
        string color = "blonde",
        string container = "longneck",
        string style = "Lager") => new
        {
            id,
            nom = name,
            marque = "Brand",
            variante = "Variant",
            style,
            couleur = color,
            degre = 5.5m,
            contenant = container,
            etiquette = "#f4e7c8",
            capsule = "#5a1520",
        };

    private static object CodeLine(string gtin, string beerId) => new
    {
        gtin,
        biere = beerId,
        contenanceCl = 33m,
        contenant = "longneck",
    };

    private async Task WriteCatalog(object[]? beers, object[] codes)
    {
        await File.WriteAllTextAsync(
            Path.Combine(_folder.FullName, "bieres.json"),
            JsonSerializer.Serialize(beers),
            TestContext.Current.CancellationToken);
        await File.WriteAllTextAsync(
            Path.Combine(_folder.FullName, "codes.json"),
            JsonSerializer.Serialize(codes),
            TestContext.Current.CancellationToken);
    }

    private Task<CatalogSyncSummary> SyncAsync() => SyncFolderAsync(_folder.FullName);

    private async Task<CatalogSyncSummary> SyncFolderAsync(string folder)
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        return await CatalogSeeder.SyncAsync(context, folder, TestContext.Current.CancellationToken);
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

    private async Task<BeerStyle?> BeerStyleAsync()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        return await context.Beers.Select(beer => beer.Style).SingleAsync(TestContext.Current.CancellationToken);
    }

    private async Task<List<BeerColor>> BeerColorsAsync()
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
}
