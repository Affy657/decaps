using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record MemberBeer(
    SeenBeer Beer,
    DateTimeOffset AddedAt,
    Rating? Rating,
    IReadOnlyList<OwnedFormat> Formats);
