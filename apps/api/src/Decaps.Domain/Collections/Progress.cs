using Decaps.Domain.Additions;

namespace Decaps.Domain.Collections;

public sealed record Progress
{
    public const int NewBeerExperience = 10;
    public const int NewFormatExperience = 5;

    private const int LevelStep = 10;

    private Progress(int experience)
    {
        Experience = experience;
        while (ExperienceAt(Level + 1) <= experience)
        {
            Level++;
        }
    }

    public int Experience { get; }

    public int Level { get; }

    public int RemainingExperience => ExperienceAt(Level + 1) - Experience;

    public double LevelProgress => 1 - ((double)RemainingExperience / (LevelStep * (Level + 1)));

    public Tier? Tier => TierStep.All.LastOrDefault(step => step.Level <= Level)?.Tier;

    public int RemainingExperienceBefore(TierStep step) => Math.Max(0, ExperienceAt(step.Level) - Experience);

    public Tier? TierGainedWith(int experience) =>
        new Progress(Experience - experience).Tier == Tier ? null : Tier;

    public Progress After(int experience) => new(Experience + experience);

    public static int ExperienceOf(BeerTraits newTraits, bool isDiscovery) =>
        NewBeerExperience
        + FirstTimes.Of([newTraits]).Experience
        + (isDiscovery ? CatalogHelp.NewBeerExperience : 0);

    public static Progress From(int beers, int formats, FirstTimes firstTimes, CatalogHelp help) =>
        new((beers * NewBeerExperience) + ((formats - beers) * NewFormatExperience) + firstTimes.Experience + help.Experience);

    private static int ExperienceAt(int level) => LevelStep * level * (level + 1) / 2;
}
