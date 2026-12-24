using System.Text.Json;
using System.Text.Json.Serialization;
using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

public static class CatalogSeeder
{
    private const string BeersFile = "beers.json";
    private const string CodesFile = "codes.json";

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        RespectNullableAnnotations = true,
        RespectRequiredConstructorParameters = true,
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase, allowIntegerValues: false) },
    };

    public static async Task<CatalogSyncSummary> SyncAsync(
        DecapsDbContext context,
        string catalogFolder,
        CatalogTarget target,
        CancellationToken cancellationToken)
    {
        var beerLines = await ReadLinesAsync<CatalogBeer>(Path.Combine(catalogFolder, BeersFile), cancellationToken);
        var codeLines = await ReadLinesAsync<CatalogCode>(Path.Combine(catalogFolder, CodesFile), cancellationToken);
        RequireKnownBeers(beerLines, codeLines);
        var beers = beerLines.Select(CatalogMapper.ToBeer).ToList();
        var codes = codeLines.Select(CatalogMapper.ToBeerCode).ToList();
        if (target == CatalogTarget.Production)
        {
            RefuseInventedBeers(codes);
        }

        await MergeAsync(context, beers, beer => beer.Id, target, cancellationToken);
        await MergeAsync(context, codes, code => code.Gtin, target, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        return new CatalogSyncSummary(beers.Count, codes.Count);
    }

    private static void RequireKnownBeers(List<CatalogBeer> beers, List<CatalogCode> codes)
    {
        var known = beers.Select(beer => beer.Id).ToHashSet(StringComparer.Ordinal);
        var orphan = codes.Find(code => code.Beer is not null && !known.Contains(code.Beer));
        if (orphan is not null)
        {
            throw new InvalidDataException($"Unknown beer: {orphan.Beer}");
        }
    }

    private static void RefuseInventedBeers(List<BeerCode> codes)
    {
        var invented = codes.Find(code => code.Gtin.IsInvented);
        if (invented is not null)
        {
            throw new InvalidDataException($"Invented beer refused in production: {invented.Gtin}");
        }
    }

    private static async Task MergeAsync<TEntity, TKey>(
        DecapsDbContext context,
        List<TEntity> lines,
        Func<TEntity, TKey> keyOf,
        CatalogTarget target,
        CancellationToken cancellationToken)
        where TEntity : class
        where TKey : notnull
    {
        var known = await context.Set<TEntity>().ToDictionaryAsync(keyOf, cancellationToken);
        foreach (var line in lines)
        {
            if (!known.TryGetValue(keyOf(line), out var stored))
            {
                context.Add(line);
            }
            else if (target == CatalogTarget.Development)
            {
                context.Entry(stored).CurrentValues.SetValues(line);
            }
        }
    }

    private static async Task<List<TLine>> ReadLinesAsync<TLine>(string path, CancellationToken cancellationToken)
    {
        await using var file = File.OpenRead(path);
        return await JsonSerializer.DeserializeAsync<List<TLine>>(file, JsonOptions, cancellationToken)
            ?? throw new InvalidDataException($"Empty catalog file: {path}");
    }
}
