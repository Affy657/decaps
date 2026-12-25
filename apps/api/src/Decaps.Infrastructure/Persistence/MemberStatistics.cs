using Decaps.Application.Friends;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberStatistics
{
    public static async Task<IReadOnlyDictionary<MemberId, CollectionStatistics>> ReadStatisticsAsync(
        this DecapsDbContext context,
        IReadOnlyCollection<MemberId> members,
        CancellationToken cancellationToken)
    {
        var beers = await context.CollectedBeers.AsNoTracking()
            .Where(collected => members.Contains(collected.MemberId)
                && collected.Formats.Any(format => format.RemovedAt == null))
            .Join(
                context.Beers,
                collected => collected.BeerId,
                beer => beer.Id,
                (collected, beer) => new
                {
                    collected.MemberId,
                    Facts = new CollectedBeerFacts(
                        new BeerTraits(beer.Color, beer.Style, beer.Brand),
                        collected.Rating,
                        collected.Formats.Count(format => format.RemovedAt == null)),
                })
            .ToListAsync(cancellationToken);
        var beersOf = beers.ToLookup(owned => owned.MemberId, owned => owned.Facts);
        var help = await context.ReadHelpAsync(members, cancellationToken);
        return help.ToDictionary(
            helper => helper.Key,
            helper => new CollectionStatistics([.. beersOf[helper.Key]], helper.Value));
    }
}
