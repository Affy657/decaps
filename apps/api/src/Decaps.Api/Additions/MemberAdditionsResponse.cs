using Decaps.Api.Reviews;
using Decaps.Application.Additions;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Api.Additions;

public sealed record MemberAdditionResponse(
    Guid Id,
    Guid? BeerId,
    string? BeerName,
    ReviewStatus Status,
    DateTimeOffset AddedAt,
    string? Photo)
{
    public static MemberAdditionResponse From(MemberAddition addition) => new(
        addition.Id.Value,
        addition.BeerId?.Value,
        addition.BeerName,
        addition.Status,
        addition.AddedAt,
        addition.HasPhoto ? AdditionToCheckResponse.PhotoOf(addition.Id) : null);
}

public sealed record MemberAdditionsResponse(
    string Username,
    BadgeColor BadgeColor,
    DateTimeOffset MemberSince,
    DateTimeOffset? BlockedAt,
    int AddedCount,
    int RejectedCount,
    IReadOnlyList<MemberAdditionResponse> Latest)
{
    public static MemberAdditionsResponse From(MemberAdditions additions) => new(
        additions.Member.Username.Value,
        additions.Member.BadgeColor,
        additions.Member.AdultConfirmedAt,
        additions.Member.AdditionsBlockedAt,
        additions.AddedCount,
        additions.RejectedCount,
        [.. additions.Latest.Select(MemberAdditionResponse.From)]);
}
