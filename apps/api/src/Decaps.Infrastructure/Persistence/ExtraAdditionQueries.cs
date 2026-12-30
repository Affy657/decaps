using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class ExtraAdditionQueries
{
    public static IQueryable<ExtraAddition> ExtraPhotosOf(this DecapsDbContext context, MemberId member) =>
        context.ExtraAdditions.Where(addition => addition.MemberId == member && addition.Photo != null);

    public static IQueryable<CollectedExtra> ExtrasShownTo(
        this DecapsDbContext context,
        MemberId reader,
        MemberId owner) =>
        context.CollectedExtras
            .Where(collected => collected.MemberId == owner)
            .Where(collected =>
                !context.ExtraAdditions.Any(addition =>
                    addition.ExtraId == collected.ExtraId && addition.Status != ReviewStatus.Approved)
                || context.CollectedExtras.Any(own =>
                    own.ExtraId == collected.ExtraId && own.MemberId == reader));

    public static async Task<int> CountAdditionsAsync(
        this DecapsDbContext context,
        MemberId member,
        DateTimeOffset since,
        CancellationToken cancellationToken) =>
        await context.Additions.CountAsync(
            addition => addition.MemberId == member && addition.AddedAt > since,
            cancellationToken)
        + await context.ExtraAdditions.CountAsync(
            addition => addition.MemberId == member && addition.AddedAt > since,
            cancellationToken);
}
