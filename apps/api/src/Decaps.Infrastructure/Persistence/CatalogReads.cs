using Decaps.Application.Breweries;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class CatalogReads
{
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
}
