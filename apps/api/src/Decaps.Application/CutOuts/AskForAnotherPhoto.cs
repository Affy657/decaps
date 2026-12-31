using Decaps.Application.Additions;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;

namespace Decaps.Application.CutOuts;

public sealed class AskForAnotherPhoto(IPhotosToCutOut waitingPhotos, IAdditionReview review)
{
    public async Task<RepairAnswer> ExecuteAsync(Guid addition, string shownName, CancellationToken cancellationToken) =>
        await waitingPhotos.FindAsync(addition, cancellationToken) switch
        {
            null => RepairAnswer.NotWaiting,
            var waiting when waiting.Name != shownName => RepairAnswer.WrongName,
            { Entry: PhotographedEntry.OfBeer(var beer), Format: var format } =>
                await review.AskForOtherPhotosAsync(beer, format, cancellationToken) == CatalogChange.Done
                    ? RepairAnswer.Done
                    : RepairAnswer.NotWaiting,
            _ => RepairAnswer.NotABeer,
        };
}
