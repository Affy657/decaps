using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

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
        IReadOnlyDictionary<Gtin, decimal?> volumes) => new(
        beer,
        collected.AddedAt,
        collected.Rating,
        collected.IsLiked,
        collected.FavoritePosition,
        hasOwnPhoto,
        [.. collected.Formats
            .OrderBy(format => format.AddedAt)
            .Select(format => new OwnedFormat(
                format.Format,
                volumes.GetValueOrDefault(format.Code),
                format.AddedAt))]);
}
