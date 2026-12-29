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
    IReadOnlyList<FormatPhotoResponse> CatalogPhotos,
    IReadOnlyList<FriendWithBeerResponse> Friends,
    BeerTotalsResponse Totals,
    bool IsChecked,
    TasteProfileResponse? TasteProfile,
    BeerInfoResponse? Info,
    IReadOnlyList<string> Cheers,
    IReadOnlyList<SentByResponse> SentBy,
    bool IsWished,
    IReadOnlyList<string> CompletedBy)
{
    public static BeerResponse From(BeerAmongFriends known, IReadOnlyList<SentBy> sentBy) => new(
        known.Beer.Id.Value,
        known.Beer.Name,
        known.Beer.Brand,
        known.Beer.Variant,
        known.Beer.Style,
        known.Beer.Color,
        known.Beer.AlcoholByVolume,
        CatalogPhotoResponse.Of(known.Beer),
        FormatPhotoResponse.From(known.Beer),
        [.. known.Friends.Select(FriendWithBeerResponse.From)],
        BeerTotalsResponse.From(known.Totals),
        known.IsChecked,
        TasteProfileResponse.From(known.TasteProfile),
        BeerInfoResponse.From(known.Info),
        [.. known.Cheers.Select(member => member.Value)],
        SentByResponse.From(sentBy),
        known.IsWished,
        [.. known.CompletedBy.Select(member => member.Value)]);
}
