using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Domain.Extras;

public sealed record Extra
{
    public required ExtraId Id { get; init; }

    public required BeerText Name { get; init; }

    public required ExtraFamily Family { get; init; }

    public required BeerFormat Format { get; init; }

    public PhotoName? Photo { get; init; }
}
