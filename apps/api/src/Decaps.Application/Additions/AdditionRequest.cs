using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public sealed record AdditionRequest(
    MemberId Member,
    ScanId Scan,
    Gtin Code,
    BeerFormat Format,
    BeerChoice Beer,
    Photo Photo,
    Photo? BackPhoto = null);
