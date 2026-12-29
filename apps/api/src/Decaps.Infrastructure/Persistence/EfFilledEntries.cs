using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfFilledEntries(DecapsDbContext context) : IFilledEntries
{
    private static readonly string BeersNamedLike =
        $"SELECT * FROM beers WHERE name_key = {WithoutAccentsNorCase.Of("{0}")}";

    public async Task<FilledEntry?> ReadAsync(EntryId entry, CancellationToken cancellationToken) =>
        await FindContentAsync(entry, cancellationToken) is { } content
            ? new FilledEntry(entry, content, await FactsOf(entry).AsNoTracking().ToListAsync(cancellationToken))
            : null;

    public async Task<EntryId?> FindAsync(FactId fact, CancellationToken cancellationToken) =>
        await context.CatalogFacts.AsNoTracking()
            .SingleOrDefaultAsync(known => known.Id == fact, cancellationToken) switch
        {
            { BeerId: { } beer } => new EntryId.OfBeer(beer),
            { BreweryId: { } brewery } => new EntryId.OfBrewery(brewery),
            _ => null,
        };

    public async Task<WrittenFacts> ReadLatestAsync(Range places, CancellationToken cancellationToken)
    {
        var facts = await context.CatalogFacts.AsNoTracking()
            .OrderByDescending(fact => fact.FilledAt)
            .ThenByDescending(fact => fact.Id)
            .Skip(places.Start.Value)
            .Take(places.End.Value - places.Start.Value)
            .ToListAsync(cancellationToken);
        var beers = facts.Select(fact => fact.BeerId).OfType<BeerId>().ToList();
        var beerNames = await context.Beers
            .Where(beer => beers.Contains(beer.Id))
            .ToDictionaryAsync(beer => beer.Id, beer => beer.Name, cancellationToken);
        var breweryNames = await context.Breweries
            .ToDictionaryAsync(brewery => brewery.Id, brewery => brewery.Name, cancellationToken);
        return new WrittenFacts(
            await context.CatalogFacts.CountAsync(cancellationToken),
            [
                .. facts.Select(fact => new WrittenFact(
                    fact,
                    fact is { BreweryId: { } brewery } ? breweryNames[brewery] : beerNames[fact.BeerId.GetValueOrDefault()],
                    fact.Field == CatalogField.Brewery
                        ? breweryNames.GetValueOrDefault(new BreweryId(Guid.Parse(fact.Value)))
                        : null)),
            ]);
    }

    public Task<TResult?> ChangeAsync<TResult>(
        EntryId entry,
        Func<FilledEntry, TResult> change,
        CancellationToken cancellationToken) =>
        context.InTransactionAsync(
            async cancelled =>
            {
                await LockAsync(entry, cancelled);
                if (await FindContentAsync(entry, cancelled) is not { } content)
                {
                    return default;
                }

                var facts = await FactsOf(entry).ToListAsync(cancelled);
                var filled = new FilledEntry(entry, content, facts);
                var result = change(filled);
                context.AddRange(filled.Facts.Except(facts));
                await SaveAsync(content, filled, cancelled);
                return result;
            },
            cancellationToken);

    public async Task<bool> AddAsync(
        Beer beer,
        IReadOnlyList<CatalogFact> facts,
        CancellationToken cancellationToken)
    {
        if (await context.Beers.FromSqlRaw(BeersNamedLike, beer.Name).AnyAsync(cancellationToken))
        {
            return false;
        }

        context.Add(beer);
        context.AddRange(facts);
        return await context.TrySaveChangesAsync(cancellationToken);
    }

    public async Task<bool> AddAsync(Brewery brewery, CatalogFact name, CancellationToken cancellationToken)
    {
        context.AddRange(brewery, name);
        return await context.TrySaveChangesAsync(cancellationToken);
    }

    private async Task SaveAsync(EntryContent before, FilledEntry filled, CancellationToken cancellationToken)
    {
        if (filled.Content != before || filled.IsRemoved)
        {
            await WriteAsync(filled, cancellationToken);
        }

        await context.SaveChangesAsync(cancellationToken);
    }

    private async Task WriteAsync(FilledEntry filled, CancellationToken cancellationToken)
    {
        switch (filled.Content)
        {
            case BeerContent { Beer: var removed } when filled.IsRemoved:
                context.Entry(removed).State = EntityState.Deleted;
                break;
            case BeerContent content:
                context.Entry(content.Beer).State = EntityState.Modified;
                await context.ReplaceInfoAsync(content.Info, cancellationToken);
                break;
            case BreweryContent content:
                context.Entry(content.Brewery).State = filled.IsRemoved ? EntityState.Deleted : EntityState.Modified;
                break;
        }
    }

    private IQueryable<CatalogFact> FactsOf(EntryId entry) => entry switch
    {
        EntryId.OfBeer(var beer) => context.CatalogFacts.Where(fact => fact.BeerId == beer).OrderBy(fact => fact.Id),
        EntryId.OfBrewery(var brewery) =>
            context.CatalogFacts.Where(fact => fact.BreweryId == brewery).OrderBy(fact => fact.Id),
        _ => throw new InvalidOperationException("The entry is neither a beer nor a brewery."),
    };

    private Task<int> LockAsync(EntryId entry, CancellationToken cancellationToken) =>
        context.Database.ExecuteSqlAsync(
            entry switch
            {
                EntryId.OfBeer(var beer) =>
                    $"""
                    SELECT 1 FROM beers WHERE id = {beer.Value} FOR UPDATE;
                    SELECT 1 FROM beer_infos WHERE beer_id = {beer.Value} FOR UPDATE
                    """,
                EntryId.OfBrewery(var brewery) => $"SELECT 1 FROM breweries WHERE id = {brewery.Value} FOR UPDATE",
                _ => throw new InvalidOperationException("The entry is neither a beer nor a brewery."),
            },
            cancellationToken);

    private async Task<EntryContent?> FindContentAsync(EntryId entry, CancellationToken cancellationToken) =>
        entry switch
        {
            EntryId.OfBeer(var beer) => await FindBeerAsync(beer, cancellationToken),
            EntryId.OfBrewery(var brewery) => await FindBreweryAsync(brewery, cancellationToken),
            _ => null,
        };

    private async Task<BeerContent?> FindBeerAsync(BeerId beer, CancellationToken cancellationToken) =>
        await context.Beers.AsNoTracking().SingleOrDefaultAsync(known => known.Id == beer, cancellationToken) is { } stored
            ? new BeerContent(
                stored,
                await context.FindInfoAsync(beer, cancellationToken) ?? new BeerInfo { BeerId = beer },
                await IsUsedAsync(beer, cancellationToken))
            : null;

    private Task<bool> IsUsedAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.Beers.AnyAsync(
            known => known.Id == beer
                && (context.CollectedBeers.Any(collected => collected.BeerId == beer)
                    || context.BeerCodes.Any(code => code.BeerId == beer)
                    || context.Additions.Any(addition => addition.BeerId == beer)
                    || context.SentBeers.Any(sent => sent.BeerId == beer)
                    || context.CodeClaims.Any(claim => claim.BeerId == beer)
                    || context.ChangeRequests.Any(request => request.BeerId == beer)),
            cancellationToken);

    private async Task<BreweryContent?> FindBreweryAsync(BreweryId brewery, CancellationToken cancellationToken) =>
        await context.Breweries.AsNoTracking().SingleOrDefaultAsync(known => known.Id == brewery, cancellationToken)
            is { } stored
            ? new BreweryContent(
                stored,
                await context.BeerInfos.AnyAsync(info => info.BreweryId == brewery, cancellationToken))
            : null;
}
