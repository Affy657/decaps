using Decaps.Domain.Additions;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberHelp
{
    public static Task<CatalogHelp> ReadHelpAsync(
        this DecapsDbContext context,
        MemberId member,
        CancellationToken cancellationToken)
    {
        var additions = context.Additions
            .Where(addition => addition.MemberId == member && addition.Status == AdditionStatus.Approved);
        return context.Members
            .Where(candidate => candidate.Id == member)
            .Select(_ => new CatalogHelp(
                additions.Count(addition => addition.Name != null),
                additions.Count(addition => addition.Name == null)))
            .SingleAsync(cancellationToken);
    }
}
