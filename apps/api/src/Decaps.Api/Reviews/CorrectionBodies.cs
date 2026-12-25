using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;

namespace Decaps.Api.Reviews;

public sealed record ClaimBody(Guid? BeerId = null, string? Name = null)
{
    public RightBeer? ToRightBeer() => this switch
    {
        { BeerId: { } beer, Name: null } => new RightBeer.Known(new BeerId(beer)),
        { BeerId: null } when BeerName.TryCreate(Name, out var name) => new RightBeer.Named(name),
        _ => null,
    };
}

public sealed record FormatBody(BeerFormat Format);

public sealed record ChangeRequestBody(BeerField Field, string Value);
