using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Domain.Additions;

public sealed record Submission(
    MemberId Member,
    Gtin Code,
    BeerFormat Format,
    PhotoName Photo,
    DateTimeOffset At,
    PhotoName? BackPhoto = null);
