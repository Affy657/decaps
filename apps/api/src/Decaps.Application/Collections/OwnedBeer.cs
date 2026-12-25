using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed record OwnedBeer(
    Beer Beer,
    DateTimeOffset AddedAt,
    Rating? Rating,
    bool IsLiked,
    int? FavoritePosition,
    bool HasOwnPhoto,
    IReadOnlyList<OwnedFormat> Formats)
{
    public static OwnedBeer From(
        Beer beer,
        CollectedBeer collected,
        bool hasOwnPhoto,
        IReadOnlyDictionary<Gtin, BeerCode> codes) => new(
        beer,
        collected.AddedAt,
        collected.Rating,
        collected.IsLiked,
        collected.FavoritePosition,
        hasOwnPhoto,
        [.. collected.Formats
            .OrderBy(format => format.AddedAt)
            .Select(format => DescribeFormat(format, collected.MemberId, codes.GetValueOrDefault(format.Code)))]);

    private static OwnedFormat DescribeFormat(CollectedFormat format, MemberId member, BeerCode? code) => new(
        format.Format,
        code?.VolumeCentiliters,
        format.AddedAt,
        code?.FormatPickedBy == member ? format.Code : null);
}
