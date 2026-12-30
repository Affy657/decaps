using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfBreweries(DecapsDbContext context) : IBreweries
{
    public async Task<BreweryPage?> ReadAsync(MemberId reader, BreweryId brewery, CancellationToken cancellationToken)
    {
        if (await FindAsync(brewery, cancellationToken) is not { } described)
        {
            return null;
        }

        var beers = await InfosShownTo(reader)
            .Where(info => info.BreweryId == brewery)
            .OrderBy(info => info.BeerId)
            .Select(info => info.BeerId)
            .ToListAsync(cancellationToken);
        return new BreweryPage(described, beers);
    }

    public async Task<IReadOnlyList<BreweryPage>> ReadBrewingAsync(MemberId reader, CancellationToken cancellationToken)
    {
        var infos = await InfosShownTo(reader)
            .Where(info => info.BreweryId != null)
            .OrderBy(info => info.BeerId)
            .Select(info => new { info.BreweryId, info.BeerId })
            .ToListAsync(cancellationToken);
        var beers = infos.ToLookup(info => info.BreweryId, info => info.BeerId);
        var breweries = await ReadAllByNameAsync(cancellationToken);
        return
        [
            .. breweries
                .Where(brewery => beers.Contains(brewery.Id))
                .Select(brewery => new BreweryPage(brewery, [.. beers[brewery.Id]])),
        ];
    }

    public async Task<IReadOnlyList<Brewery>> ReadAllByNameAsync(CancellationToken cancellationToken) =>
        await context.Breweries.AsNoTracking()
            .OrderBy(brewery => EF.Property<string>(brewery, BreweryConfiguration.NameKey))
            .ToListAsync(cancellationToken);

    public async Task<BreweryChange> SaveAsync(Brewery brewery, CancellationToken cancellationToken)
    {
        var isKnown = await context.Breweries.AnyAsync(known => known.Id == brewery.Id, cancellationToken);
        var entry = context.Entry(brewery);
        entry.State = isKnown ? EntityState.Modified : EntityState.Added;
        entry.Property(saved => saved.Logo).IsModified = false;
        return await context.TrySaveChangesAsync(cancellationToken) ? BreweryChange.Done : BreweryChange.NameTaken;
    }

    public Task<Brewery?> FindAsync(BreweryId brewery, CancellationToken cancellationToken) =>
        context.Breweries.AsNoTracking().SingleOrDefaultAsync(known => known.Id == brewery, cancellationToken);

    public Task ShowLogoAsync(BreweryId brewery, PhotoName? logo, CancellationToken cancellationToken) =>
        context.Breweries
            .Where(known => known.Id == brewery)
            .ExecuteUpdateAsync(change => change.SetProperty(known => known.Logo, logo), cancellationToken);

    public Task<CatalogChange> InformAsync(BeerInfo info, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (!await context.Beers.AnyAsync(beer => beer.Id == info.BeerId, cancellationToken)
                    || !await IsKnownOrAbsentAsync(info.BreweryId, cancellationToken))
                {
                    return CatalogChange.NotFound;
                }

                await context.ReplaceInfoAsync(info, cancellationToken);
                return CatalogChange.Done;
            },
            cancellationToken);

    private IQueryable<BeerInfo> InfosShownTo(MemberId reader) =>
        context.BeerInfos.Where(info => context.CheckedBeers().Any(beer => beer.Id == info.BeerId)
            || context.CollectedBeers.Any(collected => collected.MemberId == reader
                && collected.BeerId == info.BeerId
                && collected.Formats.Any(format => format.RemovedAt == null)));

    private async Task<bool> IsKnownOrAbsentAsync(BreweryId? brewery, CancellationToken cancellationToken) =>
        brewery is null || await context.Breweries.AnyAsync(known => known.Id == brewery, cancellationToken);
}
