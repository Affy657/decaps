using Decaps.Domain.Additions;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Infrastructure.Persistence;

internal static class OwnPhotos
{
    public static IQueryable<Addition> PhotosOf(this DecapsDbContext context, MemberId member) =>
        context.Additions.Where(addition => addition.MemberId == member && addition.Status != ReviewStatus.Rejected);
}
