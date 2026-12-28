using Decaps.Domain.Additions;
using Decaps.Domain.Reviews;

namespace Decaps.Infrastructure.Persistence;

internal static class SentPhotoQuery
{
    public static IQueryable<Addition> SentPhotos(this DecapsDbContext context) =>
        context.Additions.Where(addition => addition.Photo != null && addition.Status != ReviewStatus.Rejected);
}
