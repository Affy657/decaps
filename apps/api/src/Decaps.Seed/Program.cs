using System.Text.Json;
using Decaps.Domain.Beers;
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

var jsonOptions = new JsonSerializerOptions(JsonSerializerDefaults.Web);
var beers = JsonSerializer.Deserialize<List<CatalogBeer>>(
    await File.ReadAllTextAsync(Path.Combine(catalogFolder, "bieres.json")), jsonOptions) ?? [];
var codes = JsonSerializer.Deserialize<List<CatalogCode>>(
    await File.ReadAllTextAsync(Path.Combine(catalogFolder, "codes.json")), jsonOptions) ?? [];

await using var context = new DecapsDbContext(options);
await context.Database.MigrateAsync();
await context.BeerCodes.ExecuteDeleteAsync();
await context.Beers.ExecuteDeleteAsync();
context.Beers.AddRange(beers.Select(CatalogMapper.ToBeer));
context.BeerCodes.AddRange(codes.Select(CatalogMapper.ToBeerCode));
await context.SaveChangesAsync();

Console.WriteLine($"{beers.Count} beers, {codes.Count} codes");
