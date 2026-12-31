using Decaps.Application.Extras;
using Decaps.Domain.Beers;

namespace Decaps.Api.Extras;

public sealed record ExtraLabelBody(string Name, BeerFormat Format)
{
    public ExtraFacts? ToFacts() => BeerName.TryCreate(Name, out var name) ? new ExtraFacts(name, Format) : null;
}
