using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class BeerHelpers
{
    public static async Task<IReadOnlyList<Username>> ReadCompletedByAsync(
        this DecapsDbContext context,
        Beer beer,
        MemberId reader,
        CancellationToken cancellationToken)
    {
        var changes = await context.ChangeRequests
            .AsNoTracking()
            .Where(request => request.BeerId == beer.Id && request.Status == ReviewStatus.Approved)
            .Join(
                context.ShownMembersFor(reader),
                request => request.MemberId,
                member => (MemberId?)member.Id,
                (request, member) => new { Request = request, member.Username })
            .ToListAsync(cancellationToken);
        var photos = await context.Additions
            .Where(addition => addition.BeerId == beer.Id
                && addition.IsPhoto
                && !addition.IsPhotoToRetake
                && addition.Status == ReviewStatus.Approved)
            .WithFormat(context)
            .Join(
                context.ShownMembersFor(reader),
                sent => sent.Addition.MemberId,
                member => (MemberId?)member.Id,
                (sent, member) => new { sent.Format, sent.Addition.DecidedAt, member.Username })
            .ToListAsync(cancellationToken);
        return
        [
            .. changes
                .Where(change => change.Request.Corrections.All.Any(fact => fact.ApplyTo(beer) == beer))
                .Select(change => (change.Request.DecidedAt, change.Username))
                .Concat(photos.Where(photo => beer.PhotoOf(photo.Format) is not null).Select(photo => (photo.DecidedAt, photo.Username)))
                .OrderBy(help => help.DecidedAt)
                .Select(help => help.Username)
                .Distinct(),
        ];
    }
}
