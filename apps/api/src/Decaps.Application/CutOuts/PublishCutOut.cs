using Decaps.Application.Additions;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;
using Decaps.Application.Notifications;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Photos;

namespace Decaps.Application.CutOuts;

public sealed class PublishCutOut(
    IPhotosToCutOut waitingPhotos,
    ICatalogRepairs repairs,
    ShowCutOut show,
    IAdditionReview review,
    AnnounceApprovals announceApprovals,
    TimeProvider time)
{
    public async Task<RepairAnswer> ExecuteAsync(Guid addition, string shownName, CancellationToken cancellationToken)
    {
        if (await waitingPhotos.FindAsync(addition, cancellationToken) is not { } waiting)
        {
            return RepairAnswer.NotWaiting;
        }

        if (waiting.Name != shownName)
        {
            return RepairAnswer.WrongName;
        }

        if (await show.ReadAsync(waiting, cancellationToken) is not { } cutOut)
        {
            return RepairAnswer.CutOutMissing;
        }

        var now = time.GetUtcNow();
        var answer = await repairs.RunAsync(
            now,
            cancelled => PublishAsync(waiting, cutOut, now, cancelled),
            cancellationToken);
        if (answer == RepairAnswer.Done)
        {
            await announceApprovals.ExecuteAsync(CancellationToken.None);
        }

        return answer;
    }

    private async Task<AttemptedRepair> PublishAsync(
        PhotoToCutOut waiting,
        CatalogPhoto cutOut,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        var change = await show.ExecuteAsync(waiting, cutOut, cancellationToken);
        if (change == CatalogChange.Done && waiting.IsToCheck)
        {
            change = await review.ApproveAsync(new AdditionId(waiting.AdditionId), at, cancellationToken);
        }

        return change == CatalogChange.Done
            ? new AttemptedRepair(RepairAnswer.Done, DescribeApproval(waiting, at))
            : new AttemptedRepair(RepairAnswer.NotWaiting);
    }

    private static CatalogRepair? DescribeApproval(PhotoToCutOut waiting, DateTimeOffset at) =>
        waiting is { IsToCheck: true, Entry: PhotographedEntry.OfBeer(var beer) }
            ? CatalogRepair.ApprovePhoto(new NamedBeer(beer, waiting.Name), waiting.Code, at)
            : null;
}
