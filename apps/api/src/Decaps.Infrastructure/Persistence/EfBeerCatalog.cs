using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfBeerCatalog(DecapsDbContext context) : IBeerCatalog
{
    private static readonly string Search =
        $$"""
        WITH typed AS (SELECT {{WithOneApostrophe(WithoutAccentsNorCase.Of("{0}"))}} AS words),
        named AS (SELECT id, {{WithOneApostrophe("name_key")}} AS name_key FROM beers)
        SELECT beers.*
        FROM beers
        JOIN named USING (id)
        CROSS JOIN typed
        WHERE NOT EXISTS (
            SELECT 1
            FROM regexp_split_to_table(typed.words, ' ') AS word
            WHERE strpos(named.name_key, word) = 0)
        ORDER BY strpos(named.name_key, typed.words) = 1 DESC, length(beers.name), beers.name
        LIMIT {1}
        """;

    private static string WithOneApostrophe(string expression) => $"translate({expression}, '’', '''')";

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

    public Task FillFormatAsync(
        Gtin gtin,
        BeerFormat format,
        MemberId pickedBy,
        CancellationToken cancellationToken) =>
        context.BeerCodes
            .Where(code => code.Gtin == gtin && !code.IsPack && code.Format == null)
            .ExecuteUpdateAsync(
                code => code
                    .SetProperty(known => known.Format, format)
                    .SetProperty(known => known.FormatPickedBy, pickedBy),
                cancellationToken);

    public Task<bool> HasAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.Beers.AnyAsync(known => known.Id == beer, cancellationToken);

    public async Task<IReadOnlyList<Beer>> ReadAllAsync(CancellationToken cancellationToken) =>
        await context.Beers.AsNoTracking()
            .OrderBy(beer => EF.Property<string>(beer, BeerConfiguration.NameKey))
            .ThenBy(beer => beer.Id)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Beer>> SearchAsync(string words, int limit, CancellationToken cancellationToken) =>
        await context.Beers
            .FromSqlRaw(Search, words, limit)
            .AsNoTracking()
            .ToListAsync(cancellationToken);
}
