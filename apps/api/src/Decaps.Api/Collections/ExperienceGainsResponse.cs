using Decaps.Domain.Additions;
using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

public sealed record ExperienceGainsResponse(
    int NewBeer,
    int NewFormat,
    int DiscoveredBeer,
    int NewCode,
    int Correction)
{
    public static ExperienceGainsResponse Current { get; } = new(
        Progress.NewBeerExperience,
        Progress.NewFormatExperience,
        CatalogHelp.NewBeerExperience,
        CatalogHelp.NewCodeExperience,
        CatalogHelp.CorrectionExperience);
}
