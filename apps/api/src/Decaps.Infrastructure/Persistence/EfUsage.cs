using Decaps.Application.Usage;
using Decaps.Domain.Usage;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfUsage(DecapsDbContext context) : IUsage
{
    public Task CountMembersAsync(Week week, CancellationToken cancellationToken) =>
        context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO week_totals (starts_at, member_count, scan_count)
            SELECT {week.Start}, count(DISTINCT member_id), 0 FROM sessions WHERE last_used_on >= {week.FirstDay}
            ON CONFLICT (starts_at) DO UPDATE
            SET member_count = greatest(week_totals.member_count, excluded.member_count)
            """,
            cancellationToken);

    public Task CountScanAsync(Week week, CancellationToken cancellationToken) =>
        context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO week_totals (starts_at, member_count, scan_count) VALUES ({week.Start}, 0, 1)
            ON CONFLICT (starts_at) DO UPDATE SET scan_count = week_totals.scan_count + 1
            """,
            cancellationToken);

    public async Task<IReadOnlyList<WeekOfUse>> ReadWeeksAsync(Week first, CancellationToken cancellationToken) =>
        await context.WeekTotals
            .Where(totals => totals.StartsAt >= first.Start)
            .Select(totals => new { Totals = totals, EndsAt = totals.StartsAt.AddDays(Week.Days) })
            .Select(week => new WeekOfUse(
                Week.Of(week.Totals.StartsAt),
                week.Totals.MemberCount,
                week.Totals.ScanCount,
                context.CollectedBeers.Count(collected =>
                    collected.AddedAt >= week.Totals.StartsAt
                    && collected.AddedAt < week.EndsAt
                    && collected.Formats.Any(format => format.RemovedAt == null)),
                context.Follows.Count(follow => follow.Since >= week.Totals.StartsAt && follow.Since < week.EndsAt),
                context.SentBeers.Count(sent => sent.SentAt >= week.Totals.StartsAt && sent.SentAt < week.EndsAt)))
            .ToListAsync(cancellationToken);

    public async Task<ReturningMembers> ReadReturningAsync(
        DateTimeOffset joinedUntil,
        CancellationToken cancellationToken)
    {
        var joined = context.Members.Where(member => member.AdultConfirmedAt <= joinedUntil);
        return new ReturningMembers(
            await joined.CountAsync(cancellationToken),
            await joined.CountAsync(
                member => context.Sessions.Any(session =>
                    session.MemberId == member.Id
                    && session.LastUsedOn >= DateOnly.FromDateTime(member.AdultConfirmedAt.UtcDateTime).AddDays(Week.Days)),
                cancellationToken));
    }
}
