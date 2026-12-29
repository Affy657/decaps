using Decaps.Domain.Beers;

namespace Decaps.Application.Collections;

public sealed record OwnedFormat(
    BeerFormat Format,
    decimal? VolumeCentiliters,
    DateTimeOffset AddedAt,
    Gtin? CorrectableCode,
    SentPhoto? SentPhoto);
