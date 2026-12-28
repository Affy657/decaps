namespace Decaps.Domain.Members;

public sealed class Standing(IReadOnlyCollection<Strike> strikes)
{
    private static readonly TimeSpan BlockPeriod = TimeSpan.FromDays(30);

    public DateTimeOffset? AdditionsBlockedUntil => strikes.Max(EndOfBlockOf);

    public DateTimeOffset? SuspendedAt =>
        strikes.Where(Suspends).Min(strike => (DateTimeOffset?)strike.GivenAt);

    public DateTimeOffset? EndOfBlockOf(Strike strike) =>
        EffectOf(strike) == StrikeEffect.AdditionsBlocked ? strike.GivenAt + BlockPeriod : null;

    public bool Suspends(Strike strike) => EffectOf(strike) == StrikeEffect.AccountSuspended;

    public StrikeEffect NextEffectAt(DateTimeOffset at) => EffectOf(RankAt(at) + 1);

    public IReadOnlyList<Strike> CountedAt(DateTimeOffset at) =>
        [.. strikes.Where(strike => strike.CountsAt(at)).OrderBy(strike => strike.GivenAt)];

    private StrikeEffect EffectOf(Strike strike) =>
        strike.IsSerious ? StrikeEffect.AccountSuspended : EffectOf(RankAt(strike.GivenAt));

    private int RankAt(DateTimeOffset at) => CountedAt(at).Count;

    private static StrikeEffect EffectOf(int rank) => rank switch
    {
        <= 1 => StrikeEffect.Warning,
        2 => StrikeEffect.AdditionsBlocked,
        _ => StrikeEffect.AccountSuspended,
    };
}
