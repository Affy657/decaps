using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfApprovedAdditions(DecapsDbContext context, TimeProvider time) : IApprovedAdditions
{
    public async Task<IReadOnlyList<(MemberId Member, Notification Approval)>> TakeAsync(
        DateTimeOffset since,
        CancellationToken cancellationToken)
    {
        var waiting = await (
            from addition in context.Additions
            where addition.Status == ReviewStatus.Approved
                && EF.Property<DateTimeOffset?>(addition, AdditionConfiguration.AnnouncedAt) == null
                && addition.DecidedAt >= since
                && addition.MemberId != null
            join beer in context.Beers on addition.BeerId equals (BeerId?)beer.Id
            orderby addition.AddedAt, addition.Id
            select new { addition.Id, addition.MemberId, addition.IsPhoto, Beer = beer.Id, beer.Name })
            .ToListAsync(cancellationToken);
        var taken = new List<(MemberId, Notification)>();
        foreach (var approved in waiting)
        {
            var marked = await context.Additions
                .Where(addition => addition.Id == approved.Id && EF.Property<DateTimeOffset?>(addition, AdditionConfiguration.AnnouncedAt) == null)
                .ExecuteUpdateAsync(
                    change => change.SetProperty(
                        addition => EF.Property<DateTimeOffset?>(addition, AdditionConfiguration.AnnouncedAt),
                        time.GetUtcNow()),
                    cancellationToken);
            if (marked == 1 && approved.MemberId is { } member)
            {
                taken.Add((
                    member,
                    approved.IsPhoto
                        ? new Notification.PhotoApproved(approved.Beer, approved.Name)
                        : new Notification.AdditionApproved(approved.Beer, approved.Name)));
            }
        }

        return taken;
    }
}
