using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed record OwnedBeer(
    Beer Beer,
    DateTimeOffset AddedAt,
    Rating? Rating,
    bool IsLiked,
    Taste Taste,
    int? FavoritePosition,
    BeerFormat? FavoriteFormat,
    bool CanSendPhoto,
    IReadOnlyList<OwnedFormat> Formats)
{
    public static OwnedBeer From(
        Beer beer,
        CollectedBeer collected,
        IReadOnlyDictionary<BeerFormat, SentPhoto> sentPhotos,
        bool isBlocked,
        IReadOnlyDictionary<Gtin, BeerCode> codes) => new(
        beer,
        collected.AddedAt,
        collected.Rating,
        collected.IsLiked,
        collected.Taste,
        collected.FavoritePosition,
        collected.FavoriteFormat is { } favorite && collected.Owns(favorite) ? favorite : null,
        !isBlocked,
        [.. collected.Formats
            .OrderBy(format => format.AddedAt)
            .Select(format => DescribeFormat(
                format,
                isBlocked ? null : collected.MemberId,
                codes.GetValueOrDefault(format.Code),
                sentPhotos.GetValueOrDefault(format.Format)))]);

    public IReadOnlyList<BeerFormat> FindOwnPhotos() => FindWithoutCatalogPhoto(SentPhoto.Own);

    public IReadOnlyList<BeerFormat> FindMissingPhotos() =>
        CanSendPhoto ? FindWithoutCatalogPhoto(SentPhoto.None) : [];

    private IReadOnlyList<BeerFormat> FindWithoutCatalogPhoto(SentPhoto sentPhoto) =>
    [
        .. Formats
            .Where(owned => owned.SentPhoto == sentPhoto && Beer.PhotoOf(owned.Format) is null)
            .Select(owned => owned.Format),
    ];

    private static OwnedFormat DescribeFormat(
        CollectedFormat format,
        MemberId? corrector,
        BeerCode? code,
        SentPhoto sentPhoto) => new(
        format.Format,
        code?.VolumeCentiliters,
        format.AddedAt,
        corrector is not null && code?.FormatPickedBy == corrector ? format.Code : null,
        sentPhoto);
}
