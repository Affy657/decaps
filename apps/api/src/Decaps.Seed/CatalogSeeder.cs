using System.Text.Json;
using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

public static class CatalogSeeder
{
    private const string BeersFile = "bieres.json";
    private const string CodesFile = "codes.json";

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        RespectNullableAnnotations = true,
        RespectRequiredConstructorParameters = true,
    };

    public static async Task<CatalogSyncSummary> SyncAsync(
        DecapsDbContext context,
        string catalogFolder,
        CancellationToken cancellationToken)
    {
        var beerLines = await ReadLinesAsync<CatalogBeer>(Path.Combine(catalogFolder, BeersFile), cancellationToken);
        var codeLines = await ReadLinesAsync<CatalogCode>(Path.Combine(catalogFolder, CodesFile), cancellationToken);
        var beers = beerLines.Select(CatalogMapper.ToBeer).ToList();
        var codes = codeLines.Select(CatalogMapper.ToBeerCode).ToList();

        var knownBeers = await context.Beers.ToDictionaryAsync(beer => beer.Id, cancellationToken);
        var knownCodes = await context.BeerCodes.ToDictionaryAsync(code => code.Gtin, cancellationToken);

        foreach (var beer in beers)
        {
            if (knownBeers.TryGetValue(beer.Id, out var knownBeer))
            {
                context.Entry(knownBeer).CurrentValues.SetValues(beer);
            }
            else
            {
                context.Beers.Add(beer);
            }
        }

        foreach (var code in codes)
        {
            if (knownCodes.Remove(code.Gtin, out var knownCode))
            {
                context.Entry(knownCode).CurrentValues.SetValues(code);
            }
            else
            {
                context.BeerCodes.Add(code);
            }
        }

        context.BeerCodes.RemoveRange(knownCodes.Values);
        await context.SaveChangesAsync(cancellationToken);
        return new CatalogSyncSummary(beers.Count, codes.Count);
    }

    private static async Task<List<TLine>> ReadLinesAsync<TLine>(string path, CancellationToken cancellationToken)
    {
        await using var file = File.OpenRead(path);
        return await JsonSerializer.DeserializeAsync<List<TLine>>(file, JsonOptions, cancellationToken)
            ?? throw new InvalidDataException($"Empty catalog file: {path}");
    }
}
