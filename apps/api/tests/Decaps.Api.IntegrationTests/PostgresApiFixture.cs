using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;

namespace Decaps.Api.IntegrationTests;

public sealed class PostgresApiFixture : IAsyncLifetime
{
    public const string KnownCode = "02000000000015";
    public const string CanCode = "02000000000022";
    public const string PackCode = "02000000000169";

    private static readonly BeerId Blonde = new(new Guid("019b4f00-0000-7000-8000-000000000001"));

    private readonly PostgreSqlContainer _database = new PostgreSqlBuilder("postgres:18-alpine").Build();
    private WebApplicationFactory<Program>? _factory;

    private WebApplicationFactory<Program> Factory =>
        _factory ?? throw new InvalidOperationException("The fixture is not started.");

    public string ConnectionString => _database.GetConnectionString();

    public HttpClient CreateClient() =>
        Factory.CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

    public IServiceScope CreateScope() => Factory.Services.CreateScope();

    public Task CloseConnectionsAsync() =>
        _database.ExecScriptAsync(
            "select pg_terminate_backend(pid) from pg_stat_activity where datname = current_database() and pid <> pg_backend_pid()",
            TestContext.Current.CancellationToken);

    public async Task MigrateAsync(string? target = null)
    {
        using var scope = CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.Database.GetService<IMigrator>().MigrateAsync(target, TestContext.Current.CancellationToken);
    }

    public async Task<IEnumerable<string>> PendingMigrationsAsync()
    {
        using var scope = CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        return await context.Database.GetPendingMigrationsAsync(TestContext.Current.CancellationToken);
    }

    public async ValueTask InitializeAsync()
    {
        await _database.StartAsync();
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(host =>
            host.UseSetting("ConnectionStrings:Decaps", ConnectionString));

        using var scope = _factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.Database.MigrateAsync();
        Gtin.TryCreate(KnownCode, out var gtin);
        Gtin.TryCreate(CanCode, out var canGtin);
        Gtin.TryCreate(PackCode, out var packGtin);
        context.Beers.Add(new Beer
        {
            Id = Blonde,
            Name = "La Factice Blonde",
            Brand = "La Factice",
            Variant = "Blonde",
            Style = BeerStyle.Abbey,
            Color = BeerColor.Blonde,
            AlcoholByVolume = 6.6m,
        });
        context.BeerCodes.Add(BeerCode.Of(gtin, Blonde, format: null, volumeCentiliters: null));
        context.BeerCodes.Add(BeerCode.Of(canGtin, Blonde, BeerFormat.Can50, 50));
        context.BeerCodes.Add(BeerCode.OfPack(packGtin, Blonde));
        await context.SaveChangesAsync();
    }

    public async ValueTask DisposeAsync()
    {
        if (_factory is not null)
        {
            await _factory.DisposeAsync();
        }

        await _database.DisposeAsync();
    }
}
