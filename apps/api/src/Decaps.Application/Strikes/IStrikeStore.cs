using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Strikes;

public sealed record ContributionAuthor(Member Member, BeerName? BeerName);

public sealed record Reporter(ReportId Report, Member Member);

public interface IStrikeStore
{
    Task<Member?> FindMemberAsync(Username member, CancellationToken cancellationToken);

    Task<ContributionAuthor?> FindAuthorAsync(AdditionId addition, CancellationToken cancellationToken);

    Task<ContributionAuthor?> FindAuthorAsync(ChangeRequestId request, CancellationToken cancellationToken);

    Task<ContributionAuthor?> FindAuthorAsync(ExtraAdditionId addition, CancellationToken cancellationToken);

    Task<Member?> FindReportedAsync(ReportId report, CancellationToken cancellationToken);

    Task<IReadOnlyList<Reporter>> FindReportersAsync(ReportId report, CancellationToken cancellationToken);

    Task<IReadOnlyList<Strike>> ReadAsync(MemberId member, CancellationToken cancellationToken);

    Task GiveAsync(Strike strike, CancellationToken cancellationToken);

    Task<bool> TakeBackAsync(MemberId member, StrikeId strike, CancellationToken cancellationToken);

    Task<bool> AcknowledgeAsync(MemberId member, StrikeId strike, CancellationToken cancellationToken);
}
