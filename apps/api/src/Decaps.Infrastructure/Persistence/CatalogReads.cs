using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class CatalogReads
{
    public static IQueryable<CollectedBeer> OwnedBeers(this DecapsDbContext context) =>
        context.CollectedBeers.AsNoTracking()
            .Where(collected => collected.Formats.Any(format => format.RemovedAt == null));

    public static IQueryable<Beer> CheckedBeers(this DecapsDbContext context) =>
        context.Beers.AsNoTracking().Where(known => !context.Additions.Any(addition =>
            addition.BeerId == known.Id && addition.Name != null && addition.Status != ReviewStatus.Approved));

    public static IQueryable<Beer> BeersHiddenFrom(this DecapsDbContext context, MemberId reader) =>
        context.Beers.AsNoTracking()
            .Where(known => context.Additions.Any(addition =>
                addition.BeerId == known.Id && addition.Name != null && addition.Status != ReviewStatus.Approved))
            .Where(known => !context.Additions.Any(addition =>
                addition.BeerId == known.Id && addition.Name != null && addition.MemberId == reader))
            .Where(known => !context.CollectedBeers.Any(collected =>
                collected.BeerId == known.Id && collected.MemberId == reader));

    public static IQueryable<Beer> BeersToFind(this DecapsDbContext context) =>
        context.Beers.AsNoTracking()
            .Where(known => known.IsWrittenAhead && !known.Photos.Any())
            .Where(known => !context.OwnedBeers().Any(collected => collected.BeerId == known.Id))
            .Where(known => !context.Additions.Any(addition =>
                addition.BeerId == known.Id && addition.Status != ReviewStatus.Rejected));

    public static async Task<IReadOnlySet<BeerId>> ReadToFindAsync(
        this DecapsDbContext context,
        IReadOnlyCollection<BeerId> among,
        CancellationToken cancellationToken) =>
        await context.BeersToFind()
            .Where(known => among.Contains(known.Id))
            .Select(known => known.Id)
            .ToHashSetAsync(cancellationToken);

    public static async Task<bool> IsNeverSeenAsync(
        this DecapsDbContext context,
        BeerId beer,
        MemberId member,
        CancellationToken cancellationToken) =>
        !await context.OwnedBeers().AnyAsync(
            collected => collected.BeerId == beer && collected.MemberId != member,
            cancellationToken)
        && !await context.Additions.AnyAsync(
            addition => addition.BeerId == beer && addition.Name != null,
            cancellationToken);

    public static async Task<DescribedInfo?> ReadInfoAsync(
        this DecapsDbContext context,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        if (await context.FindInfoAsync(beer, cancellationToken) is not { } info)
        {
            return null;
        }

        var brewery = await context.Breweries.AsNoTracking()
            .SingleOrDefaultAsync(known => known.Id == info.BreweryId, cancellationToken);
        return new DescribedInfo(brewery, info.Story);
    }

    public static Task<BeerInfo?> FindInfoAsync(
        this DecapsDbContext context,
        BeerId beer,
        CancellationToken cancellationToken) =>
        context.BeerInfos.AsNoTracking().SingleOrDefaultAsync(info => info.BeerId == beer, cancellationToken);

    public static async Task<IReadOnlyList<ShownBeer>> ShowAsync(
        this DecapsDbContext context,
        IReadOnlyList<Beer> beers,
        CancellationToken cancellationToken)
    {
        var shown = beers.Select(beer => beer.Id).ToList();
        var collected = await context.CollectedBeers
            .Where(owned => shown.Contains(owned.BeerId))
            .SelectMany(owned => owned.Formats, (owned, format) => new { owned.BeerId, format.Format, format.RemovedAt })
            .Where(owned => owned.RemovedAt == null)
            .GroupBy(owned => new { owned.BeerId, owned.Format })
            .Select(same => new { same.Key.BeerId, same.Key.Format, Count = same.Count() })
            .ToListAsync(cancellationToken);
        var sold = await context.BeerCodes
            .Where(code => code.BeerId != null && shown.Contains(code.BeerId.Value) && code.Format != null)
            .GroupBy(code => new { BeerId = code.BeerId!.Value, Format = code.Format!.Value })
            .Select(same => new { same.Key.BeerId, same.Key.Format, Count = same.Count() })
            .ToListAsync(cancellationToken);
        var formats = collected.OrderByDescending(same => same.Count).ThenBy(same => same.Format)
            .Concat(sold.OrderByDescending(same => same.Count).ThenBy(same => same.Format))
            .ToLookup(same => same.BeerId, same => (BeerFormat?)same.Format);
        var toFind = await context.ReadToFindAsync(shown, cancellationToken);
        return [.. beers.Select(beer =>
            new ShownBeer(beer, formats[beer.Id].FirstOrDefault(), toFind.Contains(beer.Id)))];
    }
}
