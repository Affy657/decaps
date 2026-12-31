using Decaps.Domain.Beers;
using Decaps.Domain.Extras;

namespace Decaps.Application.CutOuts;

public abstract record PhotographedEntry(Guid Value)
{
    public sealed record OfBeer(BeerId Beer) : PhotographedEntry(Beer.Value);

    public sealed record OfExtra(ExtraId Extra) : PhotographedEntry(Extra.Value);
}
