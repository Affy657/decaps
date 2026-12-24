using Decaps.Domain.Photos;

namespace Decaps.Application.Photos;

public static class CatalogPhotos
{
    public static async Task<PhotoName> PublishAsync(
        this IPhotoStore photos,
        CatalogPhoto photo,
        CancellationToken cancellationToken)
    {
        var name = PhotoName.Generate();
        foreach (var (size, content) in photo.Sizes)
        {
            await photos.SaveAsync(name.InCatalog(size), content, cancellationToken);
        }

        return name;
    }
}
