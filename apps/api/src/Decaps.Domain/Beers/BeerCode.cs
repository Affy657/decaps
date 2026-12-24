namespace Decaps.Domain.Beers;

public sealed record BeerCode
{
    private BeerCode()
    {
    }

    public Gtin Gtin { get; private init; }

    public bool IsPack { get; private init; }

    public BeerId? BeerId { get; private init; }

    public BeerFormat? Format { get; private init; }

    public decimal? VolumeCentiliters { get; private init; }

    public static BeerCode Of(Gtin gtin, BeerId beer, BeerFormat? format, decimal? volumeCentiliters) =>
        new() { Gtin = gtin, BeerId = beer, Format = format, VolumeCentiliters = volumeCentiliters };

    public static BeerCode OfPack(Gtin gtin, BeerId? beer) =>
        new() { Gtin = gtin, IsPack = true, BeerId = beer };
}
