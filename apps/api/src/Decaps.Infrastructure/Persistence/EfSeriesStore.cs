using Decaps.Application;
using Decaps.Application.Series;
using Decaps.Domain.Beers;
using Decaps.Domain.Series;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSeriesStore(DecapsDbContext context) : ISeriesStore
{
    private static readonly string SeriesTitledLike =
        $"SELECT * FROM series WHERE title_key = {WithoutAccentsNorCase.Of("{0}")}";

    public async Task<IReadOnlyList<ShownSeries>> ReadCheckedAsync(CancellationToken cancellationToken) =>
        [.. (await ReadAsync(context.CheckedBeers(), cancellationToken))
            .Where(known => known.Beers.Count >= BeerSeries.FewestBeers)];

    public async Task<IReadOnlyList<WrittenSeries>> ReadAllAsync(CancellationToken cancellationToken)
    {
        var written = await ReadAsync(context.Beers.AsNoTracking(), cancellationToken);
        var checkedBeers = await InSeries(context.CheckedBeers()).Select(beer => beer.Id).ToHashSetAsync(cancellationToken);
        return [.. written.Select(series => new WrittenSeries(series, checkedBeers))];
    }

    public Task<SeriesChange> AddAsync(BeerSeries series, CancellationToken cancellationToken) =>
        SaveAsync(
            async () =>
            {
                var answer = await CheckAsync(series, cancellationToken);
                if (answer == SeriesChange.Done)
                {
                    context.Add(series);
                }

                return answer;
            },
            cancellationToken);

    public Task<SeriesChange> ReplaceAsync(BeerSeries series, CancellationToken cancellationToken) =>
        SaveAsync(
            async () =>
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
                    context.MarkChanged(stored);
                }

                return answer;
            },
            cancellationToken);

    public Task<SeriesChange> MoveAsync(
        IReadOnlySet<SeriesId> series,
        SeriesCategory category,
        CancellationToken cancellationToken) =>
        SaveAsync(
            async () =>
            {
                var stored = await context.Series.Where(known => series.Contains(known.Id)).ToListAsync(cancellationToken);
                if (stored.Count != series.Count)
                {
                    return SeriesChange.NotFound;
                }

                foreach (var known in stored)
                {
                    known.MoveTo(category);
                    context.MarkChanged(known);
                }

                return SeriesChange.Done;
            },
            cancellationToken);

    public async Task<bool> DeleteAsync(SeriesId series, CancellationToken cancellationToken) =>
        await context.Series.Where(known => known.Id == series).ExecuteDeleteAsync(cancellationToken) > 0;

    private Task<SeriesChange> SaveAsync(Func<Task<SeriesChange>> change, CancellationToken cancellationToken) =>
        Attempts.UntilAnsweredAsync<SeriesChange>(async () =>
        {
            var answer = await change();
            return answer != SeriesChange.Done || await context.TrySaveChangesAsync(cancellationToken) ? answer : null;
        });

    private async Task<SeriesChange> CheckAsync(BeerSeries series, CancellationToken cancellationToken)
    {
        var sameTitle = context.Series.FromSqlRaw(SeriesTitledLike, series.Title.French.Value);
        if (await sameTitle.AnyAsync(known => known.Id != series.Id, cancellationToken))
        {
            return SeriesChange.TitleTaken;
        }

        var beers = series.Beers.Select(beer => beer.BeerId).ToList();
        return await context.Beers.CountAsync(beer => beers.Contains(beer.Id), cancellationToken) == beers.Count
            ? SeriesChange.Done
            : SeriesChange.UnknownBeer;
    }

    private IQueryable<Beer> InSeries(IQueryable<Beer> beers) =>
        beers.Where(beer => context.Series.Any(known => known.Beers.Any(place => place.BeerId == beer.Id)));

    private async Task<IReadOnlyList<ShownSeries>> ReadAsync(IQueryable<Beer> readable, CancellationToken cancellationToken)
    {
        var series = await context.Series.AsNoTracking()
            .Include(known => known.Beers)
            .OrderBy(known => known.Id)
            .ToListAsync(cancellationToken);
        var held = await InSeries(readable).ToListAsync(cancellationToken);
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
