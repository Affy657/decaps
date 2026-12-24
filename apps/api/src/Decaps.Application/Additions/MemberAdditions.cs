using Decaps.Domain.Additions;
using Decaps.Domain.Members;

namespace Decaps.Application.Additions;

public sealed record MemberAddition(
    AdditionId Id,
    string? BeerName,
    AdditionStatus Status,
    DateTimeOffset AddedAt,
    bool HasPhoto);

public sealed record MemberAdditions(
    Member Member,
    int AddedCount,
    int RejectedCount,
    IReadOnlyList<MemberAddition> Latest);
