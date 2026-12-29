using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Additions;

public sealed record MemberAddition(
    AdditionId Id,
    BeerId? BeerId,
    string? BeerName,
    AdditionKind Kind,
    ReviewStatus Status,
    DateTimeOffset AddedAt,
    bool HasPhoto);

public sealed record MemberExtra(
    ExtraAdditionId Id,
    string Name,
    ReviewStatus Status,
    DateTimeOffset AddedAt,
    bool HasPhoto);

public sealed record MemberAdditions(
    Member Member,
    int AddedCount,
    int RejectedCount,
    IReadOnlyList<MemberAddition> Latest,
    IReadOnlyList<MemberExtra> LatestExtras,
    Standing Standing);
