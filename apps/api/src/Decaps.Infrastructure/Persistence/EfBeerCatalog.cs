using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfBeerCatalog(DecapsDbContext context) : IBeerCatalog
{
    public Task<Beer?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken) =>
        context.BeerCodes
            .Where(code => code.Gtin == gtin)
            .Join(context.Beers, code => code.BeerId, beer => beer.Id, (_, beer) => beer)
            .AsNoTracking()
            .FirstOrDefaultAsync(cancellationToken);
}
