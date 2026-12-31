using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Domain.Extras;

public sealed record Extra
{
    public required ExtraId Id { get; init; }

    public required BeerText Name { get; init; }

    public required ExtraFamily Family { get; init; }

    public required BeerFormat Format { get; init; }

    public PhotoName? Photo { get; init; }

    public bool IsWrittenAhead { get; init; }

    public static Extra Describe(ExtraId id, BeerName name, BeerFormat format) =>
        new() { Id = id, Name = BeerText.Of(name), Family = ExtraFamily.EnergyDrink, Format = format };
}
