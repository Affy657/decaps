using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Series;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberScores
{
    public static async Task<IReadOnlyDictionary<MemberId, Scores>> ReadScoresAsync(
        this DecapsDbContext context,
        IReadOnlyDictionary<MemberId, CollectionStatistics> statistics,
        CancellationToken cancellationToken)
    {
        var members = statistics.Keys.ToList();
        var owned = context.CollectedBeers.AsNoTracking().Where(collected =>
            members.Contains(collected.MemberId) && collected.Formats.Any(format => format.RemovedAt == null));
        var origins = await context.CountOriginsAsync(owned, cancellationToken);
        var discoveries = await context.CountDiscoveriesAsync(owned, cancellationToken);
        var series = await context.CountCompleteSeriesAsync(owned, cancellationToken);
        return statistics.ToDictionary(
            member => member.Key,
            member =>
            {
                var origin = origins.GetValueOrDefault(member.Key, Origins.None);
                return new Scores(
                    member.Value.BeerCount,
                    member.Value.FormatCount,
                    member.Value.Progress.Level,
                    series.GetValueOrDefault(member.Key),
                    origin.Breweries,
                    origin.Countries,
                    member.Value.StyleCount,
                    discoveries.GetValueOrDefault(member.Key));
            });
    }

    private static Task<Dictionary<MemberId, Origins>> CountOriginsAsync(
        this DecapsDbContext context,
        IQueryable<CollectedBeer> owned,
        CancellationToken cancellationToken) =>
        owned
            .Join(
                context.BeerInfos,
                collected => collected.BeerId,
                info => info.BeerId,
                (collected, info) => new { collected.MemberId, info.BreweryId })
            .Join(
                context.Breweries,
                brewed => brewed.BreweryId,
                brewery => brewery.Id,
                (brewed, brewery) => new { brewed.MemberId, brewery.Id, brewery.Country })
            .GroupBy(brewed => brewed.MemberId)
            .Select(brewed => new
            {
                Member = brewed.Key,
                Origins = new Origins(
                    brewed.Select(brewery => brewery.Id).Distinct().Count(),
                    brewed.Select(brewery => brewery.Country).Distinct().Count()),
            })
            .ToDictionaryAsync(member => member.Member, member => member.Origins, cancellationToken);

    private static Task<Dictionary<MemberId, int>> CountDiscoveriesAsync(
        this DecapsDbContext context,
        IQueryable<CollectedBeer> owned,
        CancellationToken cancellationToken) =>
        owned
            .Where(collected => collected.IsDiscovery)
            .Select(collected => new { collected.MemberId, collected.BeerId })
            .Union(owned.Join(
                context.Additions.Where(addition => addition.Name != null),
                collected => new { MemberId = (MemberId?)collected.MemberId, BeerId = (BeerId?)collected.BeerId },
                addition => new { addition.MemberId, addition.BeerId },
                (collected, _) => new { collected.MemberId, collected.BeerId }))
            .GroupBy(found => found.MemberId)
            .Select(found => new { Member = found.Key, Count = found.Count() })
            .ToDictionaryAsync(member => member.Member, member => member.Count, cancellationToken);

    private static async Task<Dictionary<MemberId, int>> CountCompleteSeriesAsync(
        this DecapsDbContext context,
        IQueryable<CollectedBeer> owned,
        CancellationToken cancellationToken)
    {
        var shown = context.Series
            .SelectMany(series => series.Beers)
            .Where(place => context.CheckedBeers().Any(beer => beer.Id == place.BeerId));
        var sizes = await shown
            .GroupBy(place => place.SeriesId)
            .Select(series => new { series.Key, Beers = series.Count() })
            .Where(series => series.Beers >= BeerSeries.FewestBeers)
            .ToDictionaryAsync(series => series.Key, series => series.Beers, cancellationToken);
        var found = await owned
            .Join(
                shown,
                collected => collected.BeerId,
                place => place.BeerId,
                (collected, place) => new { collected.MemberId, place.SeriesId })
            .GroupBy(held => held)
            .Select(held => new { held.Key.MemberId, held.Key.SeriesId, Beers = held.Count() })
            .ToListAsync(cancellationToken);
        return found
            .Where(held => sizes.TryGetValue(held.SeriesId, out var beers) && held.Beers == beers)
            .CountBy(held => held.MemberId)
            .ToDictionary();
    }

    private sealed record Origins(int Breweries, int Countries)
    {
        public static Origins None { get; } = new(0, 0);
    }
}
