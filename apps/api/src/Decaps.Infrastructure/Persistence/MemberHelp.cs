using Decaps.Domain.Additions;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberHelp
{
    private const int FactsOfAnEarlierVersion = 1;

    public static async Task<CatalogHelp> ReadHelpAsync(
        this DecapsDbContext context,
        MemberId member,
        CancellationToken cancellationToken) =>
        (await context.ReadHelpAsync([member], cancellationToken))[member];

    public static Task<Dictionary<MemberId, CatalogHelp>> ReadHelpAsync(
        this DecapsDbContext context,
        IReadOnlyCollection<MemberId> members,
        CancellationToken cancellationToken)
    {
        var additions = context.Additions.Where(addition => addition.Status == ReviewStatus.Approved);
        return context.Members
            .Where(member => members.Contains(member.Id))
            .Select(member => new
            {
                member.Id,
                Help = new CatalogHelp(
                    additions.Count(addition => addition.MemberId == member.Id && addition.Name != null)
                    + context.OwnedBeers().Count(collected =>
                        collected.MemberId == member.Id && collected.IsDiscovery),
                    additions.Count(addition =>
                        addition.MemberId == member.Id && addition.Name == null && !addition.IsPhoto),
                    additions
                        .Where(addition => addition.MemberId == member.Id && addition.IsPhoto)
                        .Select(addition => new { addition.Gtin, FoundTheBeer = addition.TypedName != null })
                        .Distinct()
                        .Count(),
                    context.CodeClaims.Count(claim =>
                        claim.MemberId == member.Id && claim.Status == ReviewStatus.Approved)
                    + context.ChangeRequests
                        .Where(request => request.MemberId == member.Id && request.Status == ReviewStatus.Approved)
                        .Sum(request => request.EarnedFacts ?? FactsOfAnEarlierVersion)),
            })
            .ToDictionaryAsync(helper => helper.Id, helper => helper.Help, cancellationToken);
    }
}
