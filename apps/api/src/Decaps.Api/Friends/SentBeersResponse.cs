using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record SentBeersResponse(
    IReadOnlyList<ReceivedBeerResponse> Received,
    IReadOnlyList<TastedBeerResponse> Tasted)
{
    public static SentBeersResponse From(SentBeers sentBeers) => new(
        [.. sentBeers.Received.Select(ReceivedBeerResponse.From)],
        [.. sentBeers.Tasted.Select(TastedBeerResponse.From)]);
}

public sealed record SentBeerResponse(
    Guid Id,
    string? Name,
    BeerColor? Color,
    BeerFormat Format,
    CatalogPhotoResponse? CatalogPhoto)
{
    public static SentBeerResponse From(SeenBeer beer, BeerFormat format) =>
        new(beer.Id.Value, beer.Described?.Name, beer.Color, format, CatalogPhotoResponse.Of(beer.Described, format));
}

public sealed record ReceivedBeerResponse(SentByResponse SentBy, SentBeerResponse Beer)
{
    public static ReceivedBeerResponse From(ReceivedBeer received) =>
        new(SentByResponse.From(received.SentBy), SentBeerResponse.From(received.Beer, received.Format));
}

public sealed record TastedBeerResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? Photo,
    SentBeerResponse Beer,
    decimal? Rating,
    decimal? OwnRating)
{
    public static TastedBeerResponse From(TastedBeer tasted) => new(
        tasted.Member.Username.Value,
        tasted.Member.BadgeColor,
        tasted.Member.Tier,
        ProfilePhotoEndpoints.AddressOf(tasted.Member.Photo),
        SentBeerResponse.From(tasted.Beer, tasted.Format),
        tasted.Rating?.Stars,
        tasted.OwnRating?.Stars);
}
