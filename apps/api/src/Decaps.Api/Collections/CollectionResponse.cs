using Decaps.Application.Collections;

namespace Decaps.Api.Collections;

public sealed record CollectionResponse(IReadOnlyList<OwnedBeerResponse> Beers, ProgressResponse Progress)
{
    public static CollectionResponse From(OwnedBeers collection) =>
        new([.. collection.Beers.Select(OwnedBeerResponse.From)], ProgressResponse.From(collection.Progress));
}
