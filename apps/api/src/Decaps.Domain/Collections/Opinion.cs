using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed record Opinion(Rating? Rating, bool IsLiked, Taste Taste);
