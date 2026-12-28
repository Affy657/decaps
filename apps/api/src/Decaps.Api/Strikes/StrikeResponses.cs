using Decaps.Domain.Members;

namespace Decaps.Api.Strikes;

public sealed record StrikeResponse(
    Guid Id,
    StrikeReason Reason,
    string? BeerName,
    DateTimeOffset GivenAt,
    DateTimeOffset ExpiresAt)
{
    public static StrikeResponse From(Strike strike) =>
        new(strike.Id.Value, strike.Reason, strike.BeerName?.Value, strike.GivenAt, strike.ExpiresAt);
}

public sealed record OwnStrikeResponse(
    Guid Id,
    StrikeReason Reason,
    string? BeerName,
    DateTimeOffset ExpiresAt,
    DateTimeOffset? AdditionsBlockedUntil,
    bool Suspends,
    int Rank,
    bool IsAcknowledged)
{
    public static OwnStrikeResponse From(Strike strike, Standing standing, int rank) => new(
        strike.Id.Value,
        strike.Reason,
        strike.BeerName?.Value,
        strike.ExpiresAt,
        standing.EndOfBlockOf(strike),
        standing.Suspends(strike),
        rank,
        strike.AcknowledgedAt is not null);
}
