using Decaps.Api.Beers;
using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;

namespace Decaps.Api.Additions;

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

public sealed record ReviewsResponse(IReadOnlyList<AdditionToCheckResponse> Additions);
