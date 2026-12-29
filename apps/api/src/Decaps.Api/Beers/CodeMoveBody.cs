namespace Decaps.Api.Beers;

public sealed record CodeMoveBody(Guid Beer, BeerBody? NewBeer = null);
