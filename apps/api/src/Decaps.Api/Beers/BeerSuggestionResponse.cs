using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record BeerSuggestionResponse(Guid Id, string Name, BeerColor? Color)
{
    public static BeerSuggestionResponse From(Beer beer) => new(beer.Id.Value, beer.Name, beer.Color);
}
