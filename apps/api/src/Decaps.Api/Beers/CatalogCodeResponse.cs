using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record CatalogCodeResponse(string Gtin, bool IsPack, BeerFormat? Format, decimal? VolumeCentiliters)
{
    public static CatalogCodeResponse From(BeerCode code) =>
        new(code.Gtin.Value, code.IsPack, code.Format, code.VolumeCentiliters);
}
