namespace Decaps.Domain.Collections;

public sealed record TierStep(Tier Tier, int Level)
{
    public static IReadOnlyList<TierStep> All { get; } =
    [
        new(Tier.Copper, 3),
        new(Tier.Silver, 6),
        new(Tier.Gold, 10),
        new(Tier.Ruby, 15),
        new(Tier.Emerald, 20),
        new(Tier.Brewer, 30),
    ];
}
