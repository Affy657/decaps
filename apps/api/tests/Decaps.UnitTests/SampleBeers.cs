using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

internal static class SampleBeers
{
    public static Beer Blonde { get; } = new()
    {
        Id = new BeerId(Guid.CreateVersion7()),
        Name = "La Factice Blonde",
        Brand = "La Factice",
        Variant = "Blonde",
        Color = BeerColor.Blonde,
    };
}
