using Decaps.Domain.Members;

namespace Decaps.Domain.Beers;

public sealed record BeerCode
{
    private const decimal LargestVolume = 9999;

    private BeerCode()
    {
    }

    public Gtin Gtin { get; private init; }

    public bool IsPack { get; private init; }

    public BeerId? BeerId { get; private init; }

    public BeerFormat? Format { get; private init; }

    public decimal? VolumeCentiliters { get; private init; }

    public MemberId? FormatPickedBy { get; private init; }

    public static BeerCode Of(Gtin gtin, BeerId beer, BeerFormat? format, decimal? volumeCentiliters) =>
        new() { Gtin = gtin, BeerId = beer, Format = format, VolumeCentiliters = volumeCentiliters };

    public BeerCode WithFormatPickedBy(MemberId member, BeerFormat format) =>
        this with { Format = format, FormatPickedBy = member };

    public BeerCode WithGtin(Gtin right) => this with { Gtin = right };

    public static BeerCode OfPack(Gtin gtin, BeerId? beer) =>
        new() { Gtin = gtin, IsPack = true, BeerId = beer };

    public static BeerCode? Describe(
        Gtin gtin,
        bool isPack,
        BeerId? beer,
        BeerFormat? format,
        decimal? volumeCentiliters) => (isPack, beer) switch
        {
            (true, _) when format is null && volumeCentiliters is null => OfPack(gtin, beer),
            (false, { } known) when IsVolume(volumeCentiliters) => Of(gtin, known, format, volumeCentiliters),
            _ => null,
        };

    private static bool IsVolume(decimal? centiliters) =>
        centiliters is not { } volume || (volume is > 0 and <= LargestVolume && OneDecimal.Fits(volume));
}
