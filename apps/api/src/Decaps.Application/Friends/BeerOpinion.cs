using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record BeerOpinion(Rating? Rating, bool IsLiked);
