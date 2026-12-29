using Decaps.Api.Extras;
using Decaps.Api.Reviews;
using Decaps.Api.Strikes;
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

    public static MemberAdditionResponse From(MemberExtra addition) => new(
        addition.Id.Value,
        BeerId: null,
        addition.Name,
        addition.Status,
        addition.AddedAt,
        addition.HasPhoto ? ExtraToCheckResponse.PhotoOf(addition.Id) : null);
}

public sealed record MemberAdditionsResponse(
    string Username,
    BadgeColor BadgeColor,
    DateTimeOffset MemberSince,
    DateTimeOffset? BlockedAt,
    DateTimeOffset? BlockedUntil,
    DateTimeOffset? DeletionAt,
    IReadOnlyList<StrikeResponse> Strikes,
    StrikeEffect NextStrike,
    int AddedCount,
    int RejectedCount,
    IReadOnlyList<MemberAdditionResponse> Latest)
{
    public static MemberAdditionsResponse From(MemberAdditions additions, DateTimeOffset now) => new(
        additions.Member.Username.Value,
        additions.Member.BadgeColor,
        additions.Member.AdultConfirmedAt,
        additions.Member.AdditionsBlockedAt,
        additions.Member.EndOfBlockAt(now),
        additions.Member.DeletionAt,
        [.. additions.Standing.CountedAt(now).Select(StrikeResponse.From)],
        additions.Standing.NextEffectAt(now),
        additions.AddedCount,
        additions.RejectedCount,
        [.. additions.Latest.Select(MemberAdditionResponse.From)
            .Concat(additions.LatestExtras.Select(MemberAdditionResponse.From))
            .OrderByDescending(addition => addition.AddedAt)]);
}
