using Decaps.Application.Collections;

namespace Decaps.Api.Collections;

public sealed record CollectionResponse(
    IReadOnlyList<OwnedBeerResponse> Beers,
    IReadOnlyList<Guid> Favorites,
    ProgressResponse Progress)
{
    public static CollectionResponse From(OwnedBeers collection) =>
        new(
            [.. collection.Beers.Select(OwnedBeerResponse.From)],
            [.. collection.Favorites.Select(beer => beer.Value)],
            ProgressResponse.From(collection.Progress));
}
