using Decaps.Application.Extras;
using Decaps.Domain.Assistants;
using Decaps.Domain.Extras;

namespace Decaps.Application.Assistants;

public sealed class CorrectExtra(ICatalogRepairs repairs, IExtraEditor extras, TimeProvider time)
{
    public Task<RepairAnswer> ExecuteAsync(
        ExtraId extra,
        string shownName,
        ExtraFacts facts,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        return repairs.RunAsync(
            now,
            async cancelled =>
            {
                if (await extras.FindAsync(extra, cancelled) is not { } known)
                {
                    return new AttemptedRepair(RepairAnswer.NotFound);
                }

                var right = facts.Correct(known.Extra);
                return Refuse(known, shownName, right)
                    ?? Describe(
                        await extras.CorrectAsync(extra, facts, cancelled),
                        CatalogRepair.CorrectExtra(known.Extra, right, known.Codes, now));
            },
            cancellationToken);
    }

    private static AttemptedRepair? Refuse(KnownExtra known, string shownName, Extra right) => known switch
    {
        _ when known.Extra.Name.Value != shownName => new AttemptedRepair(RepairAnswer.WrongName),
        { IsToCheck: true } => new AttemptedRepair(RepairAnswer.ExtraToCheck),
        _ when right == known.Extra => new AttemptedRepair(RepairAnswer.NothingToCorrect),
        _ => null,
    };

    private static AttemptedRepair Describe(bool isCorrected, CatalogRepair repair) =>
        isCorrected ? new AttemptedRepair(RepairAnswer.Done, repair) : new AttemptedRepair(RepairAnswer.NotFound);
}
