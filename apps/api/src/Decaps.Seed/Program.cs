using Decaps.Infrastructure.Persistence;
using Decaps.Seed;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

const string EnvironmentVariable = "DOTNET_ENVIRONMENT";

var target = Environment.GetEnvironmentVariable(EnvironmentVariable) == nameof(CatalogTarget.Development)
    ? CatalogTarget.Development
    : CatalogTarget.Production;
var configuration = new ConfigurationBuilder()
    .SetBasePath(AppContext.BaseDirectory)
    .AddJsonFile($"appsettings.{target}.json", optional: true)
    .AddEnvironmentVariables()
    .Build();
var catalogFolder = args.Length > 0 ? args[0] : "catalogue";
var options = new DbContextOptionsBuilder<DecapsDbContext>()
    .UseNpgsql(configuration.GetConnectionString("Decaps"))
    .UseSnakeCaseNamingConvention()
    .Options;

await using var context = new DecapsDbContext(options);
if (target == CatalogTarget.Development)
{
    await context.Database.MigrateAsync();
}

var catalog = await CatalogSeeder.SyncAsync(context, catalogFolder, target, CancellationToken.None);

Console.WriteLine($"{catalog.Beers} beers, {catalog.Codes} codes");
