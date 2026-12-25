using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

public sealed record FirstTimesResponse(
    IReadOnlyList<BeerColor> Colors,
    IReadOnlyList<BeerStyle> Styles,
    int BrandCount)
{
    public static FirstTimesResponse From(FirstTimes firstTimes) =>
        new(firstTimes.Colors, firstTimes.Styles, firstTimes.BrandCount);
}
