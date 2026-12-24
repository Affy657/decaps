using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

public sealed record ProgressResponse(int Experience, int Level, double LevelProgress, int RemainingExperience)
{
    public static ProgressResponse From(Progress progress) =>
        new(progress.Experience, progress.Level, progress.LevelProgress, progress.RemainingExperience);
}
