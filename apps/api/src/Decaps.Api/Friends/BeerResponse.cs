using Decaps.Api.Beers;
using Decaps.Api.Breweries;
using Decaps.Api.Photos;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.Friends;

public sealed record BeerResponse(
    Guid Id,
    string? Name,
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
    bool IsToFind,
    TasteProfileResponse? TasteProfile,
    BeerInfoResponse? Info,
    IReadOnlyList<string> Cheers,
    IReadOnlyList<SentByResponse> SentBy,
    bool IsWished,
    IReadOnlyList<string> CompletedBy)
{
    public static BeerResponse From(BeerAmongFriends known, IReadOnlyList<SentBy> sentBy) => new(
        known.SeenBeer.Id.Value,
        known.SeenBeer.Described?.Name,
        known.SeenBeer.Described?.Brand,
        known.SeenBeer.Described?.Variant,
        known.SeenBeer.Described?.Style,
        known.SeenBeer.Color,
        known.SeenBeer.Described?.AlcoholByVolume,
        CatalogPhotoResponse.Of(known.SeenBeer.Described),
        FormatPhotoResponse.From(known.SeenBeer.Described),
        [.. known.Friends.Select(FriendWithBeerResponse.From)],
        BeerTotalsResponse.From(known.Totals),
        known.IsChecked,
        known.IsToFind,
        TasteProfileResponse.From(known.TasteProfile),
        BeerInfoResponse.From(known.SeenInfo),
        [.. known.Cheers.Select(member => member.Value)],
        SentByResponse.From(sentBy),
        known.IsWished,
        [.. known.SeenCompletedBy.Select(member => member.Value)]);
}
