using Decaps.Application.Series;
using Decaps.Domain.Beers;
using Decaps.Domain.Series;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSeriesStore(DecapsDbContext context) : ISeriesStore
{
    public async Task<IReadOnlyList<ShownSeries>> ReadCheckedAsync(CancellationToken cancellationToken) =>
        [.. (await ReadAsync(context.CheckedBeers(), cancellationToken))
            .Where(known => known.Beers.Count >= BeerSeries.FewestBeers)];

    public Task<IReadOnlyList<ShownSeries>> ReadAllAsync(CancellationToken cancellationToken) =>
        ReadAsync(context.Beers.AsNoTracking(), cancellationToken);

    public async Task<SeriesChange> AddAsync(BeerSeries series, CancellationToken cancellationToken)
    {
        var answer = await CheckAsync(series, cancellationToken);
        if (answer == SeriesChange.Done)
        {
            context.Add(series);
            await context.SaveChangesAsync(cancellationToken);
        }

        return answer;
    }

    public async Task<SeriesChange> ReplaceAsync(BeerSeries series, CancellationToken cancellationToken)
    {
        if (await context.Series
            .Include(known => known.Beers)
            .SingleOrDefaultAsync(known => known.Id == series.Id, cancellationToken) is not { } stored)
        {
            return SeriesChange.NotFound;
        }

        var answer = await CheckAsync(series, cancellationToken);
        if (answer == SeriesChange.Done)
        {
            stored.Become(series);
            await context.SaveChangesAsync(cancellationToken);
        }

        return answer;
    }

    public async Task<bool> DeleteAsync(SeriesId series, CancellationToken cancellationToken) =>
        await context.Series.Where(known => known.Id == series).ExecuteDeleteAsync(cancellationToken) > 0;

    private async Task<SeriesChange> CheckAsync(BeerSeries series, CancellationToken cancellationToken)
    {
        var title = series.Title.French;
        if (await context.Series.AnyAsync(known => known.Id != series.Id && known.Title.French == title, cancellationToken))
        {
            return SeriesChange.TitleTaken;
        }

        var beers = series.Beers.Select(beer => beer.BeerId).ToList();
        return await context.Beers.CountAsync(beer => beers.Contains(beer.Id), cancellationToken) == beers.Count
            ? SeriesChange.Done
            : SeriesChange.UnknownBeer;
    }

    private async Task<IReadOnlyList<ShownSeries>> ReadAsync(IQueryable<Beer> readable, CancellationToken cancellationToken)
    {
        var series = await context.Series.AsNoTracking()
            .Include(known => known.Beers)
            .OrderBy(known => known.Id)
            .ToListAsync(cancellationToken);
        var held = await readable
            .Where(beer => context.Series.Any(known => known.Beers.Any(place => place.BeerId == beer.Id)))
            .ToListAsync(cancellationToken);
        var shown = (await context.ShowAsync(held, cancellationToken)).ToDictionary(beer => beer.Beer.Id);
        return [.. series
            .Select(known => new ShownSeries(
                known,
                [.. known.Beers
                    .Where(beer => shown.ContainsKey(beer.BeerId))
                    .OrderBy(beer => beer.Place)
                    .Select(beer => shown[beer.BeerId])]))];
    }
}
