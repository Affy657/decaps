using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

public static class CatalogSeeder
{
    private const string BeersFile = "beers.json";
    private const string BreweriesFile = "breweries.json";
    private const string CodesFile = "codes.json";

    public static async Task<CatalogSyncSummary> SyncAsync(
        DecapsDbContext context,
        string catalogFolder,
        CatalogTarget target,
        CancellationToken cancellationToken)
    {
        var breweryLines = await CatalogFile.ReadAsync<List<CatalogBrewery>>(Path.Combine(catalogFolder, BreweriesFile), cancellationToken);
        var beerLines = await CatalogFile.ReadAsync<List<CatalogBeer>>(Path.Combine(catalogFolder, BeersFile), cancellationToken);
        var codeLines = await CatalogFile.ReadAsync<List<CatalogCode>>(Path.Combine(catalogFolder, CodesFile), cancellationToken);
        RequireKnownBeers(beerLines, codeLines);
        RequireKnownBreweries(breweryLines, beerLines);
        var breweries = breweryLines.Select(CatalogMapper.ToBrewery).ToList();
        var infos = beerLines.Select(CatalogMapper.ToInfo).Where(info => !info.IsEmpty).ToList();
        var beers = beerLines.Select(CatalogMapper.ToBeer).ToList();
        var codes = codeLines.Select(CatalogMapper.ToBeerCode).ToList();
        if (target == CatalogTarget.Production)
        {
            RefuseInventedBeers(codes);
        }

        await MergeAsync(context, beers, beer => beer.Id, (stored, line) => line with { Photo = stored.Photo }, target, cancellationToken);
        await AddOrReplaceAsync(context, breweries, brewery => brewery.Id, target, cancellationToken);
        await AddOrReplaceAsync(context, infos, info => info.BeerId, target, cancellationToken);
        await MergeAsync(context, codes, code => code.Gtin, (_, line) => line, target, cancellationToken);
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

    private static void RequireKnownBreweries(List<CatalogBrewery> breweries, List<CatalogBeer> beers)
    {
        var known = breweries.Select(brewery => brewery.Id).ToHashSet(StringComparer.Ordinal);
        var orphan = beers.Find(beer => beer.Brewery is not null && !known.Contains(beer.Brewery));
        if (orphan is not null)
        {
            throw new InvalidDataException($"Unknown brewery: {orphan.Brewery}");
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
        Func<TEntity, TEntity, TEntity> correct,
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
                context.Entry(stored).CurrentValues.SetValues(correct(stored, line));
            }
        }
    }

    private static async Task AddOrReplaceAsync<TEntity, TKey>(
        DecapsDbContext context,
        List<TEntity> lines,
        Func<TEntity, TKey> keyOf,
        CatalogTarget target,
        CancellationToken cancellationToken)
        where TEntity : class
    {
        var stored = await context.Set<TEntity>().AsNoTracking().ToListAsync(cancellationToken);
        var known = stored.Select(keyOf).ToHashSet();
        foreach (var line in lines)
        {
            if (!known.Contains(keyOf(line)))
            {
                context.Add(line);
            }
            else if (target == CatalogTarget.Development)
            {
                context.Update(line);
            }
        }
    }
}
