using Decaps.Infrastructure.Persistence;
using Decaps.Seed;
using Microsoft.EntityFrameworkCore;

const string ConnectionVariable = "ConnectionStrings__Decaps";

var catalogFolder = args.Length > 0 ? args[0] : "catalogue";
var connection = Environment.GetEnvironmentVariable(ConnectionVariable)
    ?? throw new InvalidOperationException($"{ConnectionVariable} is missing.");
var options = new DbContextOptionsBuilder<DecapsDbContext>()
    .UseNpgsql(connection)
    .UseSnakeCaseNamingConvention()
    .Options;

await using var context = new DecapsDbContext(options);
await context.Database.MigrateAsync();
var catalog = await CatalogSeeder.SyncAsync(context, catalogFolder, CancellationToken.None);

Console.WriteLine($"{catalog.Beers} beers, {catalog.Codes} codes");
