using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Strikes;

public sealed record AdditionAuthor(Member Member, BeerName? BeerName);

public sealed record Reporter(ReportId Report, Member Member);

public interface IStrikeStore
{
    Task<Member?> FindMemberAsync(Username member, CancellationToken cancellationToken);

    Task<AdditionAuthor?> FindAuthorAsync(AdditionId addition, CancellationToken cancellationToken);

    Task<Member?> FindReportedAsync(ReportId report, CancellationToken cancellationToken);

    Task<IReadOnlyList<Reporter>> FindReportersAsync(ReportId report, CancellationToken cancellationToken);

    Task<IReadOnlyList<Strike>> ReadAsync(MemberId member, CancellationToken cancellationToken);

    Task GiveAsync(Strike strike, CancellationToken cancellationToken);

    Task<bool> TakeBackAsync(MemberId member, StrikeId strike, CancellationToken cancellationToken);

    Task<bool> AcknowledgeAsync(MemberId member, StrikeId strike, CancellationToken cancellationToken);
}
