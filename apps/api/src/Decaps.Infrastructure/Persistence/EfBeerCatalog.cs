using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfBeerCatalog(DecapsDbContext context) : IBeerCatalog
{
    public Task<CatalogMatch?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken) =>
        context.BeerCodes
            .Where(code => code.Gtin == gtin)
            .LeftJoin(
                context.Beers,
                code => code.BeerId,
                beer => (BeerId?)beer.Id,
                (code, beer) => new CatalogMatch(code, beer))
            .AsNoTracking()
            .FirstOrDefaultAsync(cancellationToken);
}
