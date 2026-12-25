using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

public sealed record NewTraitsResponse(BeerColor? Color, BeerStyle? Style, string? Brand)
{
    public static NewTraitsResponse From(BeerTraits traits) => new(traits.Color, traits.Style, traits.Brand);
}
