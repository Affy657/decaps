using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;

namespace Decaps.Api.IntegrationTests;

public sealed class PostgresApiFixture : IAsyncLifetime
{
    public const string KnownCode = "02000000000015";
    public const string CanCode = "02000000000022";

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
        context.Beers.Add(new Beer
        {
            Id = "la-factice-blonde",
            Name = "La Factice Blonde",
            Brand = "La Factice",
            Variant = "Blonde",
            Style = BeerStyle.Abbey,
            Color = BeerColor.Blonde,
            AlcoholByVolume = 6.6m,
            DefaultContainer = BeerContainer.Bottle33,
            LabelColor = "#f4e7c8",
            CapColor = "#5a1520",
        });
        context.BeerCodes.Add(new BeerCode { Gtin = gtin, BeerId = "la-factice-blonde" });
        context.BeerCodes.Add(new BeerCode
        {
            Gtin = canGtin,
            BeerId = "la-factice-blonde",
            Container = BeerContainer.Can50,
            VolumeCentiliters = 50,
        });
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
