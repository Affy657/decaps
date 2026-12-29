using Decaps.Domain.Beers;

namespace Decaps.Domain.Assistants;

public sealed record NamedBeer(BeerId Id, string Name);
