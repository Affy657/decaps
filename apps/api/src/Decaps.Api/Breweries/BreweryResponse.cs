using Decaps.Domain.Breweries;

namespace Decaps.Api.Breweries;

public sealed record BreweryResponse(Guid Id, string Name, Country Country)
{
    public static BreweryResponse? From(Brewery? brewery) =>
        brewery is null ? null : new BreweryResponse(brewery.Id.Value, brewery.Name, brewery.Country);
}
