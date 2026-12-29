using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed record ScanRequest(
    MemberId Member,
    ScanId Scan,
    Gtin Code,
    BeerFormat? ChosenFormat,
    Opinion? Opinion = null);
