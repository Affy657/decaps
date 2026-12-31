using Decaps.Application.Beers;
using Decaps.Application.Extras;
using Decaps.Application.Photos;
using Decaps.Domain.Photos;

namespace Decaps.Application.CutOuts;

public sealed class ShowCutOut(IPhotoStore photos, ICatalogEditor catalog, IExtraReview extras)
{
    public async Task<CatalogPhoto?> ReadAsync(PhotoToCutOut waiting, CancellationToken cancellationToken) =>
        await photos.ReadAsync(waiting.CutOutIn(PhotoSize.Small), cancellationToken) is { } small
        && await photos.ReadAsync(waiting.CutOutIn(PhotoSize.Large), cancellationToken) is { } large
        && CatalogPhoto.TryCreate(small, large, out var cutOut)
            ? cutOut
            : null;

    public async Task<CatalogChange> ExecuteAsync(
        PhotoToCutOut waiting,
        CatalogPhoto cutOut,
        CancellationToken cancellationToken)
    {
        var name = await photos.PublishAsync(cutOut, cancellationToken);
        return waiting.Entry switch
        {
            PhotographedEntry.OfBeer(var beer) =>
                await catalog.PhotographAsync(beer, waiting.Format, name, cancellationToken),
            PhotographedEntry.OfExtra(var extra) => await extras.PhotographAsync(extra, name, cancellationToken),
            _ => CatalogChange.NotFound,
        };
    }
}
