using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record CodeBody(Guid? Beer, bool IsPack, BeerFormat? Format, decimal? VolumeCentiliters)
{
    private const decimal LargestVolume = 9999;

    private BeerId? BeerId => Beer is { } beer ? new BeerId(beer) : null;

    private bool HasContainer => Format is not null || VolumeCentiliters is not null;

    private bool HasValidVolume =>
        VolumeCentiliters is not { } volume || (volume is > 0 and <= LargestVolume && OneDecimal.Fits(volume));

    public BeerCode? ToCode(Gtin gtin) => this switch
    {
        { IsPack: true, HasContainer: false } => BeerCode.OfPack(gtin, BeerId),
        { IsPack: false, BeerId: { } beer, HasValidVolume: true } => BeerCode.Of(gtin, beer, Format, VolumeCentiliters),
        _ => null,
    };
}
