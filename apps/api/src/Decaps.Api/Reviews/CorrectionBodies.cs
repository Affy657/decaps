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

public sealed record BeerCorrectionBody(BeerField Field, string Value)
{
    public BeerCorrection? ToCorrection() => BeerCorrection.TryCreate(Field, Value);
}

public sealed record ChangeRequestBody(IReadOnlyList<BeerCorrectionBody> Corrections)
{
    public BeerCorrections? ToCorrections() => BeerCorrections.TryCreate(
        [.. Corrections.Select(correction => correction?.ToCorrection())]);
}

public sealed record AcceptedChangesBody(IReadOnlyList<BeerField> Fields);
