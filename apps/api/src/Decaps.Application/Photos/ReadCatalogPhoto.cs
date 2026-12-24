using Decaps.Domain.Photos;

namespace Decaps.Application.Photos;

public sealed class ReadCatalogPhoto(IPhotoStore photos)
{
    public async Task<Photo?> ExecuteAsync(string typedName, PhotoSize size, CancellationToken cancellationToken) =>
        PhotoName.TryCreate(typedName, out var name)
            ? await photos.ReadAsync(name.InCatalog(size), cancellationToken)
            : null;
}
