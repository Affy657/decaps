using Decaps.Infrastructure.Persistence;
using Decaps.Seed;
using Microsoft.EntityFrameworkCore;

const string LocalConnection = "Host=localhost;Port=5433;Database=decaps;Username=decaps;Password=decaps";

var catalogFolder = args.Length > 0 ? args[0] : "catalogue";
var connection = Environment.GetEnvironmentVariable("ConnectionStrings__Decaps") ?? LocalConnection;
var options = new DbContextOptionsBuilder<DecapsDbContext>()
    .UseNpgsql(connection)
    .UseSnakeCaseNamingConvention()
    .Options;

await using var context = new DecapsDbContext(options);
await context.Database.MigrateAsync();
var catalog = await CatalogSeeder.SyncAsync(context, catalogFolder, CancellationToken.None);

Console.WriteLine($"{catalog.Beers} beers, {catalog.Codes} codes");
