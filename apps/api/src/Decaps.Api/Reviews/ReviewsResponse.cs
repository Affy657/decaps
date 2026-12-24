using Decaps.Api.Additions;
using Decaps.Api.Beers;
using Decaps.Application.Additions;
using Decaps.Application.Reviews;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;

namespace Decaps.Api.Reviews;

public sealed record AdditionToCheckResponse(
    Guid Id,
    AdditionKind Kind,
    string Gtin,
    ScannedBeerResponse Beer,
    string? Member,
    DateTimeOffset AddedAt,
    string Photo)
{
    public static AdditionToCheckResponse From(AdditionToCheck toCheck)
    {
        var addition = toCheck.Addition;
        return new AdditionToCheckResponse(
            addition.Id.Value,
            addition.IsNewBeer ? AdditionKind.NewBeer : AdditionKind.NewCode,
            addition.Gtin.Value,
            ScannedBeerResponse.From(new ScannedBeer(
                toCheck.Beer,
                toCheck.Code?.Format ?? addition.Format,
                toCheck.Code?.VolumeCentiliters)),
            toCheck.Member?.Username.Value,
            addition.AddedAt,
            PhotoOf(addition.Id));
    }

    internal static string PhotoOf(AdditionId addition) => $"{ApiAddress.Base}/admin/additions/{addition.Value}/photo";
}

public sealed record ClaimToCheckResponse(
    Guid Id,
    string Gtin,
    BeerSuggestionResponse Disputed,
    BeerSuggestionResponse? Right,
    string? Name,
    string? Member,
    DateTimeOffset ClaimedAt)
{
    public static ClaimToCheckResponse From(ClaimToCheck toCheck) => new(
        toCheck.Claim.Id.Value,
        toCheck.Claim.Gtin.Value,
        BeerSuggestionResponse.From(toCheck.Disputed),
        toCheck.Right is null ? null : BeerSuggestionResponse.From(toCheck.Right),
        toCheck.Claim.Name?.Value,
        toCheck.Member?.Username.Value,
        toCheck.Claim.ClaimedAt);
}

public sealed record ChangeToCheckResponse(
    Guid Id,
    ScannedBeerResponse Beer,
    BeerField Field,
    string Value,
    string? Member,
    DateTimeOffset RequestedAt)
{
    public static ChangeToCheckResponse From(ChangeToCheck toCheck) => new(
        toCheck.Request.Id.Value,
        ScannedBeerResponse.From(new ScannedBeer(toCheck.Beer, Format: null, VolumeCentiliters: null)),
        toCheck.Request.Field,
        toCheck.Request.Value,
        toCheck.Member?.Username.Value,
        toCheck.Request.RequestedAt);
}

public sealed record ReviewsResponse(
    IReadOnlyList<AdditionToCheckResponse> Additions,
    IReadOnlyList<ClaimToCheckResponse> Claims,
    IReadOnlyList<ChangeToCheckResponse> ChangeRequests);
