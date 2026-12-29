using Decaps.Application.Extras;
using Decaps.Domain.Beers;

namespace Decaps.Api.Extras;

public sealed record ExtraLabelBody(string Name, BeerFormat Format)
{
    public ExtraLabel? ToLabel() => BeerName.TryCreate(Name, out var name) ? new ExtraLabel(name, Format) : null;
}
