using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Application.Photos;

public sealed class ReplaceCatalogPhoto(IBeerCatalog catalog, ICatalogEditor editor, IPhotoStore photos)
{
    public async Task<CatalogChange> ExecuteAsync(
        BeerId beer,
        BeerFormat format,
        CatalogPhoto photo,
        CancellationToken cancellationToken) =>
        await catalog.HasAsync(beer, cancellationToken)
            ? await editor.PhotographAsync(
                beer,
                format,
                await photos.PublishAsync(photo, cancellationToken),
                cancellationToken)
            : CatalogChange.NotFound;
}
