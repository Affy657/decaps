using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record NewCodeBody(string Gtin, BeerFormat? Format, decimal? VolumeCentiliters)
{
    public BeerCode? ToCode(Gtin gtin, BeerId beer) =>
        BeerCode.Describe(gtin, isPack: false, beer, Format, VolumeCentiliters);
}
