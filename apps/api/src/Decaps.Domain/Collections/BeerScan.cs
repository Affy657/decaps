using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed record BeerScan(ScanId Id, Gtin Code, BeerFormat Format, DateTimeOffset At);
