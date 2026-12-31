using Decaps.Domain.Beers;
using Decaps.Domain.Extras;

namespace Decaps.Application.Extras;

public sealed record KnownExtra(Extra Extra, IReadOnlyList<Gtin> Codes, bool IsToCheck);
