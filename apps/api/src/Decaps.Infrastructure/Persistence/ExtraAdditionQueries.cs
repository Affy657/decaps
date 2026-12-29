using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class ExtraAdditionQueries
{
    public static IQueryable<ExtraAddition> ExtraPhotosOf(this DecapsDbContext context, MemberId member) =>
        context.ExtraAdditions.Where(addition => addition.MemberId == member && addition.Photo != null);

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
