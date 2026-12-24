using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record CodeBody(Guid? Beer, bool IsPack, BeerFormat? Format, decimal? VolumeCentiliters)
{
    public BeerCode? ToCode(Gtin gtin) => BeerCode.Describe(
        gtin,
        IsPack,
        Beer is { } beer ? new BeerId(beer) : null,
        Format,
        VolumeCentiliters);
}
