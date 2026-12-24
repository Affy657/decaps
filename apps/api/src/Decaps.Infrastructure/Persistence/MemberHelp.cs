using Decaps.Domain.Additions;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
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
            .Where(addition => addition.MemberId == member && addition.Status == ReviewStatus.Approved);
        return context.Members
            .Where(candidate => candidate.Id == member)
            .Select(_ => new CatalogHelp(
                additions.Count(addition => addition.Name != null),
                additions.Count(addition => addition.Name == null),
                context.CodeClaims.Count(claim => claim.MemberId == member && claim.Status == ReviewStatus.Approved)
                + context.ChangeRequests.Count(request =>
                    request.MemberId == member && request.Status == ReviewStatus.Approved)))
            .SingleAsync(cancellationToken);
    }
}
