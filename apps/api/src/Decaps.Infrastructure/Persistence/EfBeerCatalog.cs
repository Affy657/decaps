using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfBeerCatalog(DecapsDbContext context) : IBeerCatalog
{
    private const string BestFirst =
        """
        is_same DESC,
        is_beginning DESC,
        holds_typed DESC,
        is_held DESC,
        CASE WHEN holds_typed THEN size WHEN is_held THEN -size END
        """;

    private static readonly string Matched =
        $$"""
        WITH typed AS MATERIALIZED (
            SELECT place, words, string_to_array(words, ' ') AS list, replace(words, ' ', '') AS joined
            FROM (
                SELECT place, {{WithoutPunctuation(WithoutAccentsNorCase.Of("name"))}} AS words
                FROM unnest({0}) WITH ORDINALITY AS names (name, place)) AS cleaned),
        named AS MATERIALIZED (
            SELECT
                id,
                length(name) AS size,
                string_to_array(words, ' ') AS list,
                replace(words, ' ', '') AS joined,
                string_to_array(NULLIF(brand_words, ''), ' ') AS brand
            FROM (
                SELECT
                    id,
                    name,
                    {{WithoutPunctuation("name_key")}} AS words,
                    {{WithoutPunctuation(WithoutAccentsNorCase.Of("brand"))}} AS brand_words
                FROM beers) AS cleaned),
        matched AS (
            SELECT
                named.id,
                named.size,
                typed.place,
                named.joined = typed.joined AS is_same,
                strpos(named.joined, typed.joined) = 1 AS is_beginning,
                (SELECT bool_and(strpos(named.joined, word) > 0) FROM unnest(typed.list) AS word) AS holds_typed,
                named.list <@ typed.list AS is_held,
                COALESCE(named.brand <@ typed.list, FALSE) AS is_of_named_brand
            FROM named
            CROSS JOIN typed)
        """;

    private static readonly string Search =
        $$"""
        {{Matched}}
        SELECT id, holds_typed OR is_held AS is_look_alike, is_of_named_brand
        FROM beers
        JOIN matched USING (id)
        WHERE (holds_typed OR is_held OR is_of_named_brand) AND id <> ALL ({1})
        ORDER BY {{BestFirst}}, beers.name
        LIMIT {2}
        """;

    private static readonly string LookAlikes =
        $$"""
        {{Matched}}
        SELECT place, id
        FROM (
            SELECT
                place,
                id,
                row_number() OVER (PARTITION BY place ORDER BY {{BestFirst}}, beers.name) AS rank
            FROM matched
            JOIN beers USING (id)
            WHERE (holds_typed OR is_held) AND id <> ALL ({1})) AS ranked
        WHERE rank <= {2}
        ORDER BY place, rank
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

    public Task<Beer?> FindAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.Beers.AsNoTracking().SingleOrDefaultAsync(known => known.Id == beer, cancellationToken);

    public Task<bool> IsToFindAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.BeersToFind().AnyAsync(known => known.Id == beer, cancellationToken);

    public Task<IReadOnlySet<BeerId>> ReadToFindAsync(
        IReadOnlyCollection<BeerId> among,
        CancellationToken cancellationToken) =>
        context.ReadToFindAsync(among, cancellationToken);

    public async Task<IReadOnlyList<Beer>> ReadAllAsync(CancellationToken cancellationToken) =>
        await context.Beers.AsNoTracking()
            .OrderBy(beer => EF.Property<string>(beer, BeerConfiguration.NameKey))
            .ThenBy(beer => beer.Id)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlySet<BeerId>> ReadHiddenFromAsync(MemberId reader, CancellationToken cancellationToken) =>
        await context.BeersHiddenFrom(reader).Select(beer => beer.Id).ToHashSetAsync(cancellationToken);

    public async Task<IReadOnlyList<MatchedBeer>> SearchAsync(
        string words,
        IReadOnlyCollection<BeerId> except,
        int limit,
        CancellationToken cancellationToken)
    {
        var found = await context.Database
            .SqlQueryRaw<Match>(Search, new[] { words }, except.Select(beer => beer.Value).ToArray(), limit)
            .ToListAsync(cancellationToken);
        var known = await ReadAsync(found.Select(match => match.Id), cancellationToken);
        return
        [
            .. found
                .Where(match => known.ContainsKey(match.Id))
                .Select(match => new MatchedBeer(known[match.Id], match.IsLookAlike, match.IsOfNamedBrand)),
        ];
    }

    public async Task<ILookup<BeerId, Beer>> FindLookAlikesAsync(
        IReadOnlyList<Beer> beers,
        IReadOnlyCollection<BeerId> except,
        int limit,
        CancellationToken cancellationToken)
    {
        var found = await context.Database
            .SqlQueryRaw<LookAlike>(
                LookAlikes,
                beers.Select(beer => beer.Name).ToArray(),
                except.Select(beer => beer.Value).ToArray(),
                limit)
            .ToListAsync(cancellationToken);
        var known = await ReadAsync(found.Select(lookAlike => lookAlike.Id), cancellationToken);
        return found.Where(lookAlike => known.ContainsKey(lookAlike.Id)).ToLookup(
            lookAlike => beers[(int)lookAlike.Place - 1].Id,
            lookAlike => known[lookAlike.Id]);
    }

    private Task<Dictionary<Guid, Beer>> ReadAsync(IEnumerable<Guid> found, CancellationToken cancellationToken)
    {
        var beers = found.Select(id => new BeerId(id)).ToHashSet();
        return context.Beers
            .Where(beer => beers.Contains(beer.Id))
            .AsNoTracking()
            .ToDictionaryAsync(beer => beer.Id.Value, cancellationToken);
    }

    private sealed record Match(Guid Id, bool IsLookAlike, bool IsOfNamedBrand);

    private sealed record LookAlike(long Place, Guid Id);
}
