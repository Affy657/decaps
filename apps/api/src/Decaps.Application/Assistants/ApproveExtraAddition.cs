using Decaps.Application.Beers;
using Decaps.Application.Extras;
using Decaps.Domain.Assistants;
using Decaps.Domain.Extras;

namespace Decaps.Application.Assistants;

public sealed class ApproveExtraAddition(ICatalogRepairs repairs, IExtraReview review, TimeProvider time)
{
    public Task<RepairAnswer> ExecuteAsync(
        ExtraAdditionId addition,
        string shownName,
        ExtraFacts facts,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        return repairs.RunAsync(
            now,
            async cancelled =>
            {
                if (await review.FindToCheckAsync(addition, cancelled) is not { } waiting)
                {
                    return new AttemptedRepair(RepairAnswer.NotWaiting);
                }

                if (waiting.Extra.Name.Value != shownName)
                {
                    return new AttemptedRepair(RepairAnswer.WrongName);
                }

                return await review.ApproveAsync(addition, facts, cancelled) == CatalogChange.Done
                    ? new AttemptedRepair(
                        RepairAnswer.Done,
                        CatalogRepair.ApproveExtra(
                            waiting.Extra,
                            facts.Correct(waiting.Extra),
                            waiting.Addition.Gtin,
                            now))
                    : new AttemptedRepair(RepairAnswer.NotWaiting);
            },
            cancellationToken);
    }
}
