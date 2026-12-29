using Decaps.Application.CatalogGaps;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCatalogGaps(DecapsDbContext context) : ICatalogGaps
{
    public async Task<IReadOnlyList<BeerToComplete>> ReadBeersAsync(CancellationToken cancellationToken) =>
        await context.Beers.AsNoTracking()
            .Select(beer => new BeerToComplete(
                beer,
                context.CollectedBeers.Count(collected =>
                    collected.BeerId == beer.Id && collected.Formats.Any(format => format.RemovedAt == null)),
                context.Additions
                    .Where(addition => addition.BeerId == beer.Id && addition.Name != null)
                    .Min(addition => (DateTimeOffset?)addition.AddedAt),
                context.Additions.Any(addition =>
                    addition.BeerId == beer.Id && addition.Status == ReviewStatus.ToCheck && addition.Name != null),
                context.BeerCodes.Any(code => code.BeerId == beer.Id && !code.IsPack && code.Format == null),
                context.BeerInfos.Any(info => info.BeerId == beer.Id && info.BreweryId != null),
                context.BeerInfos.Any(info => info.BeerId == beer.Id && info.Story != null)))
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<BreweryToComplete>> ReadBreweriesAsync(CancellationToken cancellationToken) =>
        await context.Breweries.AsNoTracking()
            .Select(brewery => new BreweryToComplete(
                brewery,
                context.BeerInfos.Count(info => info.BreweryId == brewery.Id),
                context.BeerInfos.Any(info => info.BreweryId == brewery.Id
                    && context.Additions.Any(addition => addition.BeerId == info.BeerId && addition.Name != null))))
            .ToListAsync(cancellationToken);
}
