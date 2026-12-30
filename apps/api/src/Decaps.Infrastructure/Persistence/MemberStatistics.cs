using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberStatistics
{
    private const string GroupsOfBeers =
        """
        WITH described AS MATERIALIZED (
            SELECT owned.member_id, owned.formats, beers.color, beers.style, lower(beers.brand) AS brand
            FROM (
                SELECT member_id, beer_id, count(*) AS formats
                FROM collection_formats
                WHERE member_id = ANY ({0}) AND removed_at IS NULL
                GROUP BY member_id, beer_id) AS owned
            JOIN beers ON beers.id = owned.beer_id),
        brands AS (
            SELECT member_id, count(brand) AS brand_count
            FROM (SELECT DISTINCT member_id, brand FROM described) AS each_brand
            GROUP BY member_id)
        SELECT member_id, color, style, count(*)::int AS beers, sum(formats)::int AS formats, brand_count::int
        FROM described
        JOIN brands USING (member_id)
        GROUP BY member_id, color, style, brand_count
        """;

    public static async Task<IReadOnlyDictionary<MemberId, CollectionStatistics>> ReadStatisticsAsync(
        this DecapsDbContext context,
        IReadOnlyCollection<MemberId> members,
        CancellationToken cancellationToken)
    {
        var groups = await context.Database
            .SqlQueryRaw<OwnedGroup>(GroupsOfBeers, [members.Select(member => member.Value).ToArray()])
            .ToListAsync(cancellationToken);
        var groupsOf = groups.ToLookup(group => group.MemberId);
        var help = await context.ReadHelpAsync(members, cancellationToken);
        return help.ToDictionary(
            helper => helper.Key,
            helper => new CollectionStatistics(
                [.. groupsOf[helper.Key.Value].Select(group => group.Described())],
                groupsOf[helper.Key.Value].FirstOrDefault()?.BrandCount ?? 0,
                helper.Value));
    }

    public static async Task<IReadOnlyDictionary<MemberId, Tier?>> ReadTiersAsync(
        this DecapsDbContext context,
        IEnumerable<MemberId> members,
        CancellationToken cancellationToken)
    {
        var known = members.Distinct().ToList();
        return known is []
            ? new Dictionary<MemberId, Tier?>()
            : (await context.ReadStatisticsAsync(known, cancellationToken))
                .ToDictionary(member => member.Key, member => member.Value.Progress.Tier);
    }

    private sealed record OwnedGroup(
        Guid MemberId,
        string? Color,
        string? Style,
        int Beers,
        int Formats,
        int BrandCount)
    {
        public BeerGroup Described() => new(ReadName<BeerColor>(Color), ReadName<BeerStyle>(Style), Beers, Formats);

        private static TName? ReadName<TName>(string? name)
            where TName : struct, Enum =>
            name is null ? null : Enum.Parse<TName>(name);
    }
}
