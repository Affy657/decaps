using Decaps.Application.Members;
using Decaps.Domain.Additions;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Strikes;

public sealed class GiveStrike(IStrikeStore strikes, IAdminList admins, TimeProvider time)
{
    public async Task<bool> ExecuteAsync(
        Username username,
        StrikeId id,
        Offence offence,
        CancellationToken cancellationToken) =>
        await strikes.FindMemberAsync(username, cancellationToken) is { } member
        && await TryGiveAsync(id, member, offence, cancellationToken);

    public async Task ForAdditionAsync(AdditionId addition, StrikeReason reason, CancellationToken cancellationToken)
    {
        if (await strikes.FindAuthorAsync(addition, cancellationToken) is { } author)
        {
            await TryGiveAsync(
                new StrikeId(addition.Value),
                author.Member,
                new Offence(reason, author.BeerName),
                cancellationToken);
        }
    }

    public async Task ForReportedAsync(ReportId report, StrikeReason reason, CancellationToken cancellationToken)
    {
        if (await strikes.FindReportedAsync(report, cancellationToken) is { } reported)
        {
            await TryGiveAsync(new StrikeId(report.Value), reported, new Offence(reason), cancellationToken);
        }
    }

    public async Task ForReportersAsync(ReportId report, CancellationToken cancellationToken)
    {
        foreach (var reporter in await strikes.FindReportersAsync(report, cancellationToken))
        {
            await TryGiveAsync(
                new StrikeId(reporter.Report.Value),
                reporter.Member,
                new Offence(StrikeReason.AbusiveReports),
                cancellationToken);
        }
    }

    private async Task<bool> TryGiveAsync(
        StrikeId id,
        Member member,
        Offence offence,
        CancellationToken cancellationToken)
    {
        if (admins.Contains(member.EmailHash))
        {
            return false;
        }

        await strikes.GiveAsync(Strike.Give(id, member.Id, offence, time.GetUtcNow()), cancellationToken);
        return true;
    }
}
