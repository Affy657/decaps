using Decaps.Application.Strikes;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfStrikes(DecapsDbContext context, TimeProvider time) : IStrikeStore
{
    public Task<Member?> FindMemberAsync(Username member, CancellationToken cancellationToken) =>
        context.Members.AsNoTracking().SingleOrDefaultAsync(candidate => candidate.Username == member, cancellationToken);

    public async Task<ContributionAuthor?> FindAuthorAsync(AdditionId addition, CancellationToken cancellationToken)
    {
        var found = await context.Additions
            .Where(candidate => candidate.Id == addition)
            .Join(
                context.Members,
                candidate => candidate.MemberId,
                member => (MemberId?)member.Id,
                (candidate, member) => new
                {
                    Member = member,
                    candidate.Name,
                    Known = context.Beers
                        .Where(beer => candidate.BeerId == beer.Id)
                        .Select(beer => beer.Name)
                        .FirstOrDefault(),
                })
            .AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);
        return found is null ? null : AuthorOf(found.Member, found.Known, found.Name);
    }

    public async Task<ContributionAuthor?> FindAuthorAsync(ChangeRequestId request, CancellationToken cancellationToken)
    {
        var found = await (
            from suggested in context.ChangeRequests
            where suggested.Id == request
            join member in context.Members on suggested.MemberId equals (MemberId?)member.Id
            join beer in context.Beers on suggested.BeerId equals (BeerId?)beer.Id
            select new { Member = member, beer.Name })
            .AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);
        return found is null ? null : AuthorOf(found.Member, found.Name);
    }

    public Task<ContributionAuthor?> FindAuthorAsync(ExtraAdditionId addition, CancellationToken cancellationToken) =>
        context.ExtraAdditions
            .Where(candidate => candidate.Id == addition)
            .Join(
                context.Members,
                candidate => candidate.MemberId,
                member => (MemberId?)member.Id,
                (candidate, member) => new ContributionAuthor(member, candidate.Name))
            .AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);

    public Task<Member?> FindReportedAsync(ReportId report, CancellationToken cancellationToken) =>
        context.Reports
            .Where(candidate => candidate.Id == report)
            .Join(context.Members, candidate => candidate.ReportedMemberId, member => member.Id, (_, member) => member)
            .AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);

    public async Task<IReadOnlyList<Reporter>> FindReportersAsync(ReportId report, CancellationToken cancellationToken) =>
        await context.Reports
            .Where(decided => decided.Id == report)
            .SelectMany(decided => context.Reports.Where(together =>
                together.ReportedMemberId == decided.ReportedMemberId
                && together.Subject == decided.Subject
                && together.Content == decided.Content
                && together.DecidedAt == decided.DecidedAt))
            .Join(
                context.Members,
                together => together.MemberId,
                member => (MemberId?)member.Id,
                (together, member) => new Reporter(together.Id, member))
            .AsNoTracking()
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Strike>> ReadAsync(MemberId member, CancellationToken cancellationToken) =>
        await context.Strikes
            .AsNoTracking()
            .Where(strike => strike.MemberId == member)
            .OrderBy(strike => strike.GivenAt)
            .ToListAsync(cancellationToken);

    public Task GiveAsync(Strike strike, CancellationToken cancellationToken) =>
        ChangeAsync(
            strike.MemberId,
            given =>
            {
                if (given.TrueForAll(known => known.Id != strike.Id))
                {
                    given.Add(strike);
                    context.Add(strike);
                }

                return true;
            },
            cancellationToken);

    public Task<bool> TakeBackAsync(MemberId member, StrikeId strike, CancellationToken cancellationToken) =>
        ChangeAsync(
            member,
            given =>
            {
                context.RemoveRange(given.FindAll(known => known.Id == strike));
                return given.RemoveAll(known => known.Id == strike) > 0;
            },
            cancellationToken);

    public async Task<bool> AcknowledgeAsync(MemberId member, StrikeId strike, CancellationToken cancellationToken)
    {
        var read = await context.Strikes.SingleOrDefaultAsync(
            candidate => candidate.Id == strike && candidate.MemberId == member,
            cancellationToken);
        read?.Acknowledge(time.GetUtcNow());
        return read is not null && await context.TrySaveChangesAsync(cancellationToken);
    }

    private static ContributionAuthor AuthorOf(Member member, string? known, BeerName? proposed = null) =>
        new(member, BeerName.TryCreate(known, out var name) ? name : proposed);

    private Task<bool> ChangeAsync(
        MemberId id,
        Func<List<Strike>, bool> change,
        CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                context.ChangeTracker.Clear();
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                await context.LockAsync(id, cancelled);
                var member = await context.Members.SingleOrDefaultAsync(candidate => candidate.Id == id, cancelled);
                var given = await context.Strikes.Where(strike => strike.MemberId == id).ToListAsync(cancelled);
                if (member is null || !change(given))
                {
                    return false;
                }

                member.Answer(new Standing(given));
                await context.SaveChangesAsync(cancelled);
                await transaction.CommitAsync(cancelled);
                return true;
            },
            cancellationToken);
}
