using Decaps.Domain.Beers;

namespace Decaps.Domain.Extras;

public readonly record struct ExtraOpinion(Rating? Rating, bool IsLiked);
