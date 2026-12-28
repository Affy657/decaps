using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Reviews;

namespace Decaps.Api.Additions;

public sealed record OwnAdditionResponse(
    Guid Id,
    Guid? BeerId,
    string? BeerName,
    AdditionKind Kind,
    ReviewStatus Status,
    DateTimeOffset AddedAt)
{
    public static OwnAdditionResponse From(MemberAddition addition) => new(
        addition.Id.Value,
        addition.BeerId?.Value,
        addition.BeerName,
        addition.Kind,
        addition.Status,
        addition.AddedAt);
}
