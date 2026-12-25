using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

public sealed record TierStepResponse(Tier Tier, int Level, int RemainingExperience)
{
    public static IReadOnlyList<TierStepResponse> From(Progress progress) =>
        [.. TierStep.All.Select(step => new TierStepResponse(step.Tier, step.Level, progress.RemainingExperienceBefore(step)))];
}
