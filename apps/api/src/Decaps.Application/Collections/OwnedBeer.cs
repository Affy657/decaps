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
    bool HasOwnPhoto,
    IReadOnlyList<OwnedFormat> Formats)
{
    public static OwnedBeer From(
        Beer beer,
        CollectedBeer collected,
        bool hasOwnPhoto,
        bool isBlocked,
        IReadOnlyDictionary<Gtin, BeerCode> codes) => new(
        beer,
        collected.AddedAt,
        collected.Rating,
        collected.IsLiked,
        collected.Taste,
        collected.FavoritePosition,
        collected.FavoriteFormat is { } favorite && collected.Owns(favorite) ? favorite : null,
        hasOwnPhoto,
        [.. collected.Formats
            .OrderBy(format => format.AddedAt)
            .Select(format => DescribeFormat(format, isBlocked ? null : collected.MemberId, codes.GetValueOrDefault(format.Code)))]);

    private static OwnedFormat DescribeFormat(CollectedFormat format, MemberId? corrector, BeerCode? code) => new(
        format.Format,
        code?.VolumeCentiliters,
        format.AddedAt,
        corrector is not null && code?.FormatPickedBy == corrector ? format.Code : null);
}
