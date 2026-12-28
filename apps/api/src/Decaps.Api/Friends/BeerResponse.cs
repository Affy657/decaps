using Decaps.Api.Beers;
using Decaps.Api.Breweries;
using Decaps.Api.Photos;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.Friends;

public sealed record BeerResponse(
    Guid Id,
    string Name,
    string? Brand,
    string? Variant,
    BeerStyle? Style,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    CatalogPhotoResponse? CatalogPhoto,
    IReadOnlyList<FriendWithBeerResponse> Friends,
    BeerTotalsResponse Totals,
    bool IsChecked,
    TasteProfileResponse? TasteProfile,
    BeerInfoResponse? Info,
    IReadOnlyList<string> Cheers)
{
    public static BeerResponse From(BeerAmongFriends known) => new(
        known.Beer.Id.Value,
        known.Beer.Name,
        known.Beer.Brand,
        known.Beer.Variant,
        known.Beer.Style,
        known.Beer.Color,
        known.Beer.AlcoholByVolume,
        CatalogPhotoResponse.From(known.Beer.Photo),
        [.. known.Friends.Select(FriendWithBeerResponse.From)],
        BeerTotalsResponse.From(known.Totals),
        known.IsChecked,
        TasteProfileResponse.From(known.TasteProfile),
        BeerInfoResponse.From(known.Info),
        [.. known.Cheers.Select(member => member.Value)]);
}
