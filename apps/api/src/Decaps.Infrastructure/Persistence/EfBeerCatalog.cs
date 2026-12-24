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

    public Task<bool> HasAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.Beers.AnyAsync(known => known.Id == beer, cancellationToken);

    public async Task<IReadOnlyList<Beer>> SearchAsync(string words, int limit, CancellationToken cancellationToken) =>
        await context.Beers
            .FromSql(
                $"""
                WITH typed AS (
                    SELECT lower(regexp_replace(normalize({words}, NFD), '[̀-ͯ]', '', 'g')) AS words
                )
                SELECT beers.*
                FROM beers, typed
                WHERE NOT EXISTS (
                    SELECT 1
                    FROM regexp_split_to_table(typed.words, ' ') AS word
                    WHERE strpos(beers.name_key, word) = 0)
                ORDER BY strpos(beers.name_key, typed.words) = 1 DESC, length(beers.name), beers.name
                LIMIT {limit}
                """)
            .AsNoTracking()
            .ToListAsync(cancellationToken);
}
