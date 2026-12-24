using Decaps.Infrastructure.Persistence;
using Decaps.Seed;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

var configuration = new ConfigurationBuilder()
    .SetBasePath(AppContext.BaseDirectory)
    .AddJsonFile("appsettings.Development.json")
    .AddEnvironmentVariables()
    .Build();
var catalogFolder = args.Length > 0 ? args[0] : "catalogue";
var options = new DbContextOptionsBuilder<DecapsDbContext>()
    .UseNpgsql(configuration.GetConnectionString("Decaps"))
    .UseSnakeCaseNamingConvention()
    .Options;

await using var context = new DecapsDbContext(options);
await context.Database.MigrateAsync();
var catalog = await CatalogSeeder.SyncAsync(context, catalogFolder, CancellationToken.None);

Console.WriteLine($"{catalog.Beers} beers, {catalog.Codes} codes");
