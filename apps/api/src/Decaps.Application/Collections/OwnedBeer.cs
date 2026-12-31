using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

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
    IReadOnlyList<BeerField> AwaitedFields,
    IReadOnlyList<OwnedFormat> Formats,
    IReadOnlyList<BeerFormat> KnownFormats)
{
    public static OwnedBeer From(
        Beer beer,
        CollectedBeer collected,
        IReadOnlyDictionary<BeerFormat, SentPhoto> sentPhotos,
        IReadOnlySet<BeerField> sentFields,
        bool isBlocked,
        IReadOnlyDictionary<Gtin, BeerCode> codes,
        IEnumerable<BeerFormat> catalogFormats) => new(
        beer,
        collected.AddedAt,
        collected.Rating,
        collected.IsLiked,
        collected.Taste,
        collected.FavoritePosition,
        collected.FavoriteFormat is { } favorite && collected.Owns(favorite) ? favorite : null,
        !isBlocked,
        isBlocked ? [] : [.. beer.MissingFields.Where(field => !sentFields.Contains(field))],
        [.. collected.Formats
            .OrderBy(format => format.AddedAt)
            .Select(format => DescribeFormat(
                format,
                isBlocked ? null : collected.MemberId,
                codes.GetValueOrDefault(format.Code),
                sentPhotos.GetValueOrDefault(format.Format)))],
        [.. catalogFormats.Union(collected.Formats.Select(format => format.Format)).Order()]);

    public IReadOnlyList<BeerPhoto> FindOwnPhotos() =>
    [
        .. FindWithoutCatalogPhoto().SelectMany<OwnedFormat, BeerPhoto>(owned =>
            owned.SentPhoto?.Own is { } name ? [new BeerPhoto(owned.Format, name)] : []),
    ];

    public IReadOnlyList<BeerFormat> FindMissingPhotos() =>
        CanSendPhoto
            ? [.. FindWithoutCatalogPhoto().Where(owned => owned.SentPhoto is null or { IsToRetake: true }).Select(owned => owned.Format)]
            : [];

    private IEnumerable<OwnedFormat> FindWithoutCatalogPhoto() =>
        Formats.Where(owned => Beer.PhotoOf(owned.Format) is null);

    private static OwnedFormat DescribeFormat(
        CollectedFormat format,
        MemberId? corrector,
        BeerCode? code,
        SentPhoto? sentPhoto) => new(
        format.Format,
        code?.VolumeCentiliters,
        format.AddedAt,
        corrector is not null && code?.FormatPickedBy == corrector ? format.Code : null,
        sentPhoto);
}
