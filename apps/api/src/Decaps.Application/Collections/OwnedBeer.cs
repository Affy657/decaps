using Decaps.Domain.Beers;

namespace Decaps.Application.Collections;

public sealed record OwnedBeer(Beer Beer, DateTimeOffset AddedAt, IReadOnlyList<OwnedFormat> Formats);
