using Decaps.Domain.Beers;

namespace Decaps.Api.Collections;

public sealed record ScanBody(Guid ScanId, string Gtin, BeerFormat? Format, OpinionBody? Opinion = null);
