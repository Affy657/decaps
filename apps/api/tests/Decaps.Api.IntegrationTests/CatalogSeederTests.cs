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
    private const string Leffe = "leffe-blonde";
    private const string Kronenbourg = "kronenbourg";
    private const string LeffeCode = "05410228142218";
    private const string KronenbourgCode = "03080210003319";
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
        await WriteCatalog([BeerLine(Leffe, "Leffe Blonde")], [CodeLine(LeffeCode, Leffe)]);

        var summary = await SyncAsync();

        summary.Should().Be(new CatalogSyncSummary(1, 1));
        (await BeerNamesAsync()).Should().Equal("Leffe Blonde");
        (await CodesAsync()).Should().Equal(LeffeCode);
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

    [Fact]
    public async Task Updates_a_beer_in_place()
    {
        await WriteCatalog([BeerLine(Leffe, "Leffe Blonde")], [CodeLine(LeffeCode, Leffe)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Leffe, "Leffe Blonde corrigée")], [CodeLine(LeffeCode, Leffe)]);
        await SyncAsync();

        (await BeerNamesAsync()).Should().Equal("Leffe Blonde corrigée");
    }

    [Fact]
    public async Task Keeps_a_beer_that_left_the_catalog()
    {
        await WriteCatalog(
            [BeerLine(Leffe, "Leffe Blonde"), BeerLine(Kronenbourg, "Kronenbourg")],
            [CodeLine(LeffeCode, Leffe)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Leffe, "Leffe Blonde")], [CodeLine(LeffeCode, Leffe)]);
        await SyncAsync();

        (await BeerNamesAsync()).Should().Equal("Kronenbourg", "Leffe Blonde");
    }

    [Fact]
    public async Task Removes_a_code_that_left_the_catalog()
    {
        await WriteCatalog(
            [BeerLine(Leffe, "Leffe Blonde")],
            [CodeLine(LeffeCode, Leffe), CodeLine(KronenbourgCode, Leffe)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Leffe, "Leffe Blonde")], [CodeLine(LeffeCode, Leffe)]);
        await SyncAsync();

        (await CodesAsync()).Should().Equal(LeffeCode);
    }

    [Fact]
    public async Task Leaves_the_database_untouched_when_a_line_is_invalid()
    {
        await WriteCatalog([BeerLine(Leffe, "Leffe Blonde")], [CodeLine(LeffeCode, Leffe)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Leffe, "Nouveau nom")], [CodeLine("not-a-code", Leffe)]);
        var sync = SyncAsync;

        await sync.Should().ThrowAsync<InvalidDataException>();
        (await BeerNamesAsync()).Should().Equal("Leffe Blonde");
        (await CodesAsync()).Should().Equal(LeffeCode);
    }

    [Fact]
    public async Task Leaves_the_database_untouched_when_a_code_has_no_beer()
    {
        await WriteCatalog([BeerLine(Leffe, "Leffe Blonde")], [CodeLine(LeffeCode, Leffe)]);
        await SyncAsync();

        await WriteCatalog([BeerLine(Leffe, "Nouveau nom")], [CodeLine(LeffeCode, "unknown-beer")]);
        var sync = SyncAsync;

        await sync.Should().ThrowAsync<DbUpdateException>();
        (await BeerNamesAsync()).Should().Equal("Leffe Blonde");
        (await CodesAsync()).Should().Equal(LeffeCode);
    }

    private static object BeerLine(string id, string name) => new
    {
        id,
        nom = name,
        marque = "Marque",
        variante = "Variante",
        style = "Lager",
        couleur = "blonde",
        degre = 5.5m,
        contenant = "longneck",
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

    private async Task WriteCatalog(object[] beers, object[] codes)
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
