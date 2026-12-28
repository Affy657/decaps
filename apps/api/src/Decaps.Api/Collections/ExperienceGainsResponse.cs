using Decaps.Domain.Additions;
using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

public sealed record ExperienceGainsResponse(
    int NewBeer,
    int NewFormat,
    int NewColor,
    int NewStyle,
    int NewBrand,
    int DiscoveredBeer,
    int NewCode,
    int BeerPhoto,
    int Correction)
{
    public static ExperienceGainsResponse Current { get; } = new(
        Progress.NewBeerExperience,
        Progress.NewFormatExperience,
        FirstTimes.NewColorExperience,
        FirstTimes.NewStyleExperience,
        FirstTimes.NewBrandExperience,
        CatalogHelp.NewBeerExperience,
        CatalogHelp.NewCodeExperience,
        CatalogHelp.PhotoExperience,
        CatalogHelp.CorrectionExperience);
}
