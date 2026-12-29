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
        WITH typed AS (
            SELECT words, string_to_array(words, ' ') AS list, replace(words, ' ', '') AS joined
            FROM (SELECT {{WithoutPunctuation(WithoutAccentsNorCase.Of("{0}"))}} AS words) AS cleaned),
        named AS (
            SELECT id, length(name) AS size, string_to_array(words, ' ') AS list, replace(words, ' ', '') AS joined
            FROM (SELECT id, name, {{WithoutPunctuation("name_key")}} AS words FROM beers) AS cleaned),
        matched AS (
            SELECT
                named.id,
                named.size,
                named.joined = typed.joined AS is_same,
                strpos(named.joined, typed.joined) = 1 AS is_beginning,
                (SELECT bool_and(strpos(named.joined, word) > 0) FROM unnest(typed.list) AS word) AS holds_typed,
                named.list <@ typed.list AS is_held
            FROM named
            CROSS JOIN typed)
        SELECT beers.*
        FROM beers
        JOIN matched USING (id)
        WHERE holds_typed OR is_held
        ORDER BY
            is_same DESC,
            is_beginning DESC,
            holds_typed DESC,
            CASE WHEN holds_typed THEN size ELSE -size END,
            beers.name
        LIMIT {1}
        """;

    private static string WithoutPunctuation(string expression) => $"translate({expression}, '’''.,-', '')";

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

    public async Task<IReadOnlyList<CatalogMatch>> FindSimilarCodesAsync(
        IReadOnlyCollection<Gtin> codes,
        CancellationToken cancellationToken)
    {
        string[] endings = [.. codes.Select(code => code.RightHalf).Distinct()];
        return await context.BeerCodes
            .FromSql($"SELECT * FROM beer_codes WHERE right(gtin, {Gtin.RightHalfLength}) = ANY({endings})")
            .OrderBy(code => code.Gtin)
            .LeftJoin(
                context.Beers,
                code => code.BeerId,
                beer => (BeerId?)beer.Id,
                (code, beer) => new CatalogMatch(code, beer))
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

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
