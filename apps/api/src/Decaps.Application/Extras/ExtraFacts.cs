using Decaps.Domain.Beers;
using Decaps.Domain.Extras;

namespace Decaps.Application.Extras;

public sealed record ExtraFacts(BeerName? Name = null, BeerFormat? Format = null)
{
    public Extra Correct(Extra extra) => extra with
    {
        Name = Name is { } name ? BeerText.Of(name) : extra.Name,
        Format = Format ?? extra.Format,
    };
}
