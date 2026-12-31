using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Domain.Reviews;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfApprovals(DecapsDbContext context, TimeProvider time) : IApprovals
{
    public async Task<IReadOnlyList<(MemberId Member, Notification Approval)>> TakeAsync(
        DateTimeOffset since,
        CancellationToken cancellationToken) =>
        [
            .. await TakeAdditionsAsync(since, cancellationToken),
            .. await TakeChangesAsync(since, cancellationToken),
        ];

    private async Task<List<(MemberId, Notification)>> TakeAdditionsAsync(
        DateTimeOffset since,
        CancellationToken cancellationToken)
    {
        var waiting = await (
            from sent in WaitingSince(context.Additions, since).WithFormat(context)
            join beer in context.Beers on sent.Addition.BeerId equals (BeerId?)beer.Id
            orderby sent.Addition.AddedAt, sent.Addition.Id
            select new
            {
                sent.Addition.Id,
                sent.Addition.MemberId,
                sent.Addition.IsPhoto,
                sent.Format,
                Beer = beer,
                IsRewarded = !context.Additions.Any(earlier =>
                    earlier.IsPhoto
                    && earlier.Status == ReviewStatus.Approved
                    && earlier.MemberId == sent.Addition.MemberId
                    && earlier.Gtin == sent.Addition.Gtin
                    && (earlier.TypedName != null) == (sent.Addition.TypedName != null)
                    && (earlier.DecidedAt < sent.Addition.DecidedAt
                        || (earlier.DecidedAt == sent.Addition.DecidedAt
                            && earlier.AddedAt < sent.Addition.AddedAt))),
            })
            .ToListAsync(cancellationToken);
        var taken = new List<(MemberId, Notification)>();
        foreach (var approved in waiting)
        {
            if (approved.MemberId is { } member
                && await MarkAsync(context.Additions.Where(addition => addition.Id == approved.Id), cancellationToken))
            {
                taken.Add((
                    member,
                    approved.IsPhoto
                        ? new Notification.PhotoApproved(
                            approved.Beer.Id,
                            approved.Beer.Name,
                            approved.Beer.PhotoOf(approved.Format) is not null,
                            approved.IsRewarded)
                        : new Notification.AdditionApproved(approved.Beer.Id, approved.Beer.Name)));
            }
        }

        return taken;
    }

    private async Task<List<(MemberId, Notification)>> TakeChangesAsync(
        DateTimeOffset since,
        CancellationToken cancellationToken)
    {
        var waiting = await (
            from request in WaitingSince(context.ChangeRequests, since)
            join beer in context.Beers on request.BeerId equals (BeerId?)beer.Id
            orderby request.RequestedAt, request.Id
            select new { request.Id, request.MemberId, request.EarnedFacts, Beer = beer.Id, beer.Name })
            .ToListAsync(cancellationToken);
        var taken = new List<(MemberId, Notification)>();
        foreach (var approved in waiting)
        {
            if (approved.MemberId is { } member
                && await MarkAsync(context.ChangeRequests.Where(request => request.Id == approved.Id), cancellationToken))
            {
                taken.Add((
                    member,
                    new Notification.ChangeApproved(approved.Beer, approved.Name, approved.EarnedFacts ?? 0)));
            }
        }

        return taken;
    }

    private static IQueryable<TContribution> WaitingSince<TContribution>(
        IQueryable<TContribution> contributions,
        DateTimeOffset since)
        where TContribution : Contribution =>
        contributions.Where(contribution =>
            contribution.Status == ReviewStatus.Approved
            && EF.Property<DateTimeOffset?>(contribution, ContributionConfiguration.AnnouncedAt) == null
            && contribution.DecidedAt >= since
            && contribution.MemberId != null);

    private async Task<bool> MarkAsync<TContribution>(
        IQueryable<TContribution> approved,
        CancellationToken cancellationToken)
        where TContribution : Contribution =>
        await approved
            .Where(contribution => EF.Property<DateTimeOffset?>(contribution, ContributionConfiguration.AnnouncedAt) == null)
            .ExecuteUpdateAsync(
                change => change.SetProperty(
                    contribution => EF.Property<DateTimeOffset?>(contribution, ContributionConfiguration.AnnouncedAt),
                    time.GetUtcNow()),
                cancellationToken) == 1;
}
