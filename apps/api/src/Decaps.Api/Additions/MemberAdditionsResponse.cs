using Decaps.Application.Additions;
using Decaps.Domain.Additions;

namespace Decaps.Api.Additions;

public sealed record MemberAdditionResponse(string? BeerName, AdditionStatus Status, DateTimeOffset AddedAt);

public sealed record MemberAdditionsResponse(
    string Username,
    DateTimeOffset MemberSince,
    DateTimeOffset? BlockedAt,
    int AddedCount,
    int RejectedCount,
    IReadOnlyList<MemberAdditionResponse> Latest)
{
    public static MemberAdditionsResponse From(MemberAdditions additions) => new(
        additions.Member.Username.Value,
        additions.Member.AdultConfirmedAt,
        additions.Member.AdditionsBlockedAt,
        additions.AddedCount,
        additions.RejectedCount,
        [.. additions.Latest.Select(addition =>
            new MemberAdditionResponse(addition.BeerName, addition.Status, addition.AddedAt))]);
}
