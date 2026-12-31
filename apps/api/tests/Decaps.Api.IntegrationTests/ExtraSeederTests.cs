using System.Text.Json;
using AwesomeAssertions;
using Decaps.Domain.Extras;
using Decaps.Infrastructure.Persistence;
using Decaps.Seed;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class ExtraSeederTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string InventedCode = "02000000000305";
    private const string OrdinaryCode = "00000000000017";

    private readonly DirectoryInfo _folder = Directory.CreateTempSubdirectory("decaps-extras-");

    public async ValueTask InitializeAsync()
    {
        await database.InDatabaseAsync(async context =>
        {
            await context.CollectedExtras.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
            await context.ExtraCodes.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
            return await context.Extras.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
        });
        await WriteAsync("breweries.json", []);
        await WriteAsync("beers.json", []);
        await WriteAsync("codes.json", []);
    }

    public ValueTask DisposeAsync()
    {
        _folder.Delete(recursive: true);
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Loads_the_extras_of_the_example_catalog()
    {
        await SyncAsync(Path.Combine(AppContext.BaseDirectory, "catalogue"));

        (await NamesAsync()).Should().Contain("Turbo Mouette Original");
        (await CodesAsync()).Should().OnlyContain(code => code.Gtin.IsInvented);
    }

    [Fact]
    public async Task Does_without_extras_when_the_catalog_has_none()
    {
        await SyncAsync(_folder.FullName);

        (await NamesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Updates_an_extra_in_place()
    {
        await WriteAsync("extras.json", [Line("Turbo Mouette", InventedCode)]);
        await SyncAsync(_folder.FullName);

        await WriteAsync("extras.json", [Line("Turbo Mouette Original", InventedCode)]);
        await SyncAsync(_folder.FullName);

        (await NamesAsync()).Should().Equal("Turbo Mouette Original");
        (await CodesAsync()).Should().ContainSingle();
    }

    [Fact]
    public async Task Refuses_a_code_that_already_belongs_to_a_beer()
    {
        await WriteAsync("codes.json", [new { gtin = InventedCode, pack = true }]);
        await WriteAsync("extras.json", [Line("Turbo Mouette", InventedCode)]);
        var sync = () => SyncAsync(_folder.FullName);

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage($"Code written twice: {InventedCode}");
        (await NamesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_the_code_of_a_beer_that_a_member_added()
    {
        await WriteAsync("extras.json", [Line("Turbo Mouette", PostgresApiFixture.CanCode)]);
        var sync = () => SyncAsync(_folder.FullName);

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage($"Code of a beer: {PostgresApiFixture.CanCode}");
        (await NamesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_a_beer_with_the_code_of_a_can()
    {
        await WriteAsync("extras.json", [Line("Turbo Mouette", InventedCode)]);
        await SyncAsync(_folder.FullName);
        await WriteAsync("codes.json", [new { gtin = InventedCode, pack = true }]);
        await WriteAsync("extras.json", []);
        var sync = () => SyncAsync(_folder.FullName);

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage($"Code of an extra: {InventedCode}");
    }

    [Theory]
    [InlineData(" ", InventedCode, CatalogTarget.Development, "Invalid extra: gull")]
    [InlineData("Turbo Mouette", "12", CatalogTarget.Development, "Invalid GTIN: 12")]
    [InlineData("Turbo Mouette", InventedCode, CatalogTarget.Production, $"Invented beer refused in production: {InventedCode}")]
    public async Task Names_the_line_that_it_refuses(string name, string code, CatalogTarget target, string message)
    {
        await WriteAsync("extras.json", [Line(name, code)]);
        var sync = () => SyncAsync(_folder.FullName, target);

        await sync.Should().ThrowAsync<InvalidDataException>().WithMessage(message);
        (await NamesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Adds_an_ordinary_extra_to_production()
    {
        await WriteAsync("extras.json", [Line("Turbo Mouette", OrdinaryCode)]);

        await SyncAsync(_folder.FullName, CatalogTarget.Production);

        (await NamesAsync()).Should().Equal("Turbo Mouette");
    }

    [Theory]
    [InlineData(CatalogTarget.Development, false)]
    [InlineData(CatalogTarget.Production, true)]
    public async Task Marks_as_written_ahead_only_what_goes_to_production(CatalogTarget target, bool isWrittenAhead)
    {
        await WriteAsync("extras.json", [Line("Turbo Mouette", OrdinaryCode)]);

        await SyncAsync(_folder.FullName, target);

        (await database.InDatabaseAsync(context =>
            context.Extras.AsNoTracking().SingleAsync(TestContext.Current.CancellationToken)))
            .IsWrittenAhead.Should().Be(isWrittenAhead);
    }

    private static object Line(string name, string code) =>
        new { id = "gull", name, family = "energyDrink", format = "slimCan25", codes = new[] { code } };

    private Task WriteAsync(string file, object[] lines) =>
        File.WriteAllTextAsync(
            Path.Combine(_folder.FullName, file),
            JsonSerializer.Serialize(lines),
            TestContext.Current.CancellationToken);

    private async Task SyncAsync(string folder, CatalogTarget target = CatalogTarget.Development)
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await CatalogSeeder.SyncAsync(context, folder, target, DateTimeOffset.UtcNow, TestContext.Current.CancellationToken);
    }

    private Task<List<string>> NamesAsync() => database.InDatabaseAsync(async context =>
        (await context.Extras.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken))
            .ConvertAll(extra => extra.Name.Value));

    private Task<List<ExtraCode>> CodesAsync() => database.InDatabaseAsync(context =>
        context.ExtraCodes.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken));
}
