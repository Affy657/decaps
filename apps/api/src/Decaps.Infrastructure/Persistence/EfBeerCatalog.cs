using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfBeerCatalog(DecapsDbContext context) : IBeerCatalog
{
    public async Task<ScannedBeer?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken)
    {
        var match = await context.BeerCodes
            .Where(code => code.Gtin == gtin && !code.IsPack)
            .Join(context.Beers, code => code.BeerId, beer => (BeerId?)beer.Id, (code, beer) => new { Code = code, Beer = beer })
            .AsNoTracking()
            .FirstOrDefaultAsync(cancellationToken);

        return match is null ? null : new ScannedBeer(match.Beer, match.Code.Format, match.Code.VolumeCentiliters);
    }
}
