namespace Decaps.Api.Beers;

public sealed record NewBeerBody(Guid Id, BeerBody Beer, NewCodeBody? Code = null);
