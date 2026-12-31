using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Series;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

public static class CatalogSeeder
{
    private const string BeersFile = "beers.json";
    private const string BreweriesFile = "breweries.json";
    private const string CodesFile = "codes.json";
    private const string ExtrasFile = "extras.json";
    private const string SeriesFile = "series.json";

    public static async Task<CatalogSyncSummary> SyncAsync(
        DecapsDbContext context,
        string catalogFolder,
        CatalogTarget target,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        var breweryLines = await CatalogFile.ReadAsync<List<CatalogBrewery>>(Path.Combine(catalogFolder, BreweriesFile), cancellationToken);
        var beerLines = await CatalogFile.ReadAsync<List<CatalogBeer>>(Path.Combine(catalogFolder, BeersFile), cancellationToken);
        var codeLines = await CatalogFile.ReadAsync<List<CatalogCode>>(Path.Combine(catalogFolder, CodesFile), cancellationToken);
        var extraLines = await ReadExtrasAsync(catalogFolder, cancellationToken);
        var seriesLines = await ReadSeriesAsync(catalogFolder, cancellationToken);
        RequireKnownBeers(beerLines, [.. codeLines.Select(code => code.Beer), .. seriesLines.SelectMany(line => line.Beers)]);
        RequireKnownBreweries(breweryLines, beerLines);
        var breweries = breweryLines.Select(CatalogMapper.ToBrewery).ToList();
        var infos = beerLines.Select(CatalogMapper.ToInfo).Where(info => !info.IsEmpty).ToList();
        var beers = beerLines
            .Select(CatalogMapper.ToBeer)
            .Select(beer => beer with { IsWrittenAhead = target == CatalogTarget.Production })
            .ToList();
        var codes = codeLines.Select(CatalogMapper.ToBeerCode).ToList();
        var extras = extraLines
            .Select(CatalogMapper.ToExtra)
            .Select(extra => extra with { IsWrittenAhead = target == CatalogTarget.Production })
            .ToList();
        var extraCodes = extraLines.SelectMany(CatalogMapper.ToExtraCodes).ToList();
        RequireOneMeaning([.. codes.Select(code => code.Gtin), .. extraCodes.Select(code => code.Gtin)]);
        await RequireFreeCodesAsync(context, codes, extraCodes, cancellationToken);
        var series = seriesLines.Select(line => CatalogMapper.ToSeries(line, at)).ToList();
        if (target == CatalogTarget.Production)
        {
            RefuseInventedDrinks([.. codes.Select(code => code.Gtin), .. extraCodes.Select(code => code.Gtin)]);
        }

        await MergeAsync(context, beers, beer => beer.Id, target, cancellationToken);
        await AddOrReplaceAsync(context, breweries, brewery => brewery.Id, target, cancellationToken);
        await AddOrReplaceAsync(context, infos, info => info.BeerId, target, cancellationToken);
        await MergeAsync(context, codes, code => code.Gtin, target, cancellationToken);
        await MergeAsync(context, extras, extra => extra.Id, target, cancellationToken);
        await MergeAsync(context, extraCodes, code => code.Gtin, target, cancellationToken);
        await MergeSeriesAsync(context, series, target, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        return new CatalogSyncSummary(beers.Count, codes.Count);
    }

    private static void RequireKnownBeers(List<CatalogBeer> beers, List<string?> named)
    {
        var known = beers.Select(beer => beer.Id).ToHashSet(StringComparer.Ordinal);
        var orphan = named.Find(beer => beer is not null && !known.Contains(beer));
        if (orphan is not null)
        {
            throw new InvalidDataException($"Unknown beer: {orphan}");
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

    private static void RequireOneMeaning(IReadOnlyList<Gtin> codes)
    {
        var shared = codes.GroupBy(code => code).FirstOrDefault(same => same.Skip(1).Any());
        if (shared is not null)
        {
            throw new InvalidDataException($"Code written twice: {shared.Key}");
        }
    }

    private static async Task MergeSeriesAsync(
        DecapsDbContext context,
        List<BeerSeries> lines,
        CatalogTarget target,
        CancellationToken cancellationToken)
    {
        var known = await context.Series
            .Include(series => series.Beers)
            .ToDictionaryAsync(series => series.Id, cancellationToken);
        foreach (var line in lines)
        {
            if (!known.TryGetValue(line.Id, out var stored))
            {
                context.Add(line);
            }
            else if (target == CatalogTarget.Development)
            {
                stored.Become(line);
            }
        }
    }

    private static async Task RequireFreeCodesAsync(
        DecapsDbContext context,
        List<BeerCode> codes,
        List<ExtraCode> extraCodes,
        CancellationToken cancellationToken)
    {
        var wanted = extraCodes.ConvertAll(code => code.Gtin);
        var taken = await context.BeerCodes.AsNoTracking()
            .FirstOrDefaultAsync(code => wanted.Contains(code.Gtin), cancellationToken);
        if (taken is not null)
        {
            throw new InvalidDataException($"Code of a beer: {taken.Gtin}");
        }

        var beers = codes.ConvertAll(code => code.Gtin);
        var extra = await context.ExtraCodes.AsNoTracking()
            .FirstOrDefaultAsync(code => beers.Contains(code.Gtin), cancellationToken);
        if (extra is not null)
        {
            throw new InvalidDataException($"Code of an extra: {extra.Gtin}");
        }
    }

    private static void RefuseInventedDrinks(IReadOnlyList<Gtin> codes)
    {
        var invented = codes.Where(code => code.IsInvented).Take(1).ToList();
        if (invented is [var refused])
        {
            throw new InvalidDataException($"Invented beer refused in production: {refused}");
        }
    }

    private static async Task<List<CatalogExtra>> ReadExtrasAsync(string catalogFolder, CancellationToken cancellationToken)
    {
        var path = Path.Combine(catalogFolder, ExtrasFile);
        return File.Exists(path) ? await CatalogFile.ReadAsync<List<CatalogExtra>>(path, cancellationToken) : [];
    }

    private static async Task<List<CatalogSeries>> ReadSeriesAsync(string catalogFolder, CancellationToken cancellationToken)
    {
        var path = Path.Combine(catalogFolder, SeriesFile);
        return File.Exists(path) ? await CatalogFile.ReadAsync<List<CatalogSeries>>(path, cancellationToken) : [];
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
