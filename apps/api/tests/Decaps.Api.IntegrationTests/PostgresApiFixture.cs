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
    public const string KnownCode = "05410228142218";

    private readonly PostgreSqlContainer _database = new PostgreSqlBuilder("postgres:18-alpine").Build();
    private WebApplicationFactory<Program>? _factory;

    public HttpClient CreateClient() =>
        (_factory ?? throw new InvalidOperationException("The fixture is not started.")).CreateClient();

    public async ValueTask InitializeAsync()
    {
        await _database.StartAsync();
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(host =>
            host.UseSetting("ConnectionStrings:Decaps", _database.GetConnectionString()));

        using var scope = _factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.Database.MigrateAsync();
        Gtin.TryCreate(KnownCode, out var gtin);
        context.Beers.Add(new Beer
        {
            Id = "leffe-blonde",
            Name = "Leffe Blonde",
            Brand = "Leffe",
            Variant = "Blonde",
            Style = "Abbaye",
            Color = BeerColor.Blonde,
            AlcoholByVolume = 6.6m,
            DefaultContainer = BeerContainer.Bottle33,
            LabelColor = "#f4e7c8",
            CapColor = "#5a1520",
        });
        context.BeerCodes.Add(new BeerCode { Gtin = gtin, BeerId = "leffe-blonde" });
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
