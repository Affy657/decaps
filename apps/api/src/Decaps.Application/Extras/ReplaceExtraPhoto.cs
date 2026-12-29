using Decaps.Application.Beers;
using Decaps.Application.Photos;
using Decaps.Domain.Extras;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public sealed class ReplaceExtraPhoto(IExtraStore extras, IExtraReview review, IPhotoStore photos)
{
    public async Task<CatalogChange> ExecuteAsync(
        ExtraId extra,
        CatalogPhoto photo,
        CancellationToken cancellationToken) =>
        await extras.HasAsync(extra, cancellationToken)
            ? await review.PhotographAsync(extra, await photos.PublishAsync(photo, cancellationToken), cancellationToken)
            : CatalogChange.NotFound;
}
