using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Collections;

public sealed record OwnedBeer(
    Beer Beer,
    DateTimeOffset AddedAt,
    Rating? Rating,
    bool IsLiked,
    IReadOnlyList<OwnedFormat> Formats);
