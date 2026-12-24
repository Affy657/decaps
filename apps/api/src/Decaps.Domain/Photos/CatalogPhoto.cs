using System.Diagnostics.CodeAnalysis;

namespace Decaps.Domain.Photos;

public sealed record CatalogPhoto
{
    private const int SmallHeight = 320;
    private const int LargeHeight = 960;

    private CatalogPhoto(Photo small, Photo large)
    {
        Sizes = new Dictionary<PhotoSize, Photo> { [PhotoSize.Small] = small, [PhotoSize.Large] = large };
    }

    public IReadOnlyDictionary<PhotoSize, Photo> Sizes { get; }

    public static int HeightOf(PhotoSize size) => size == PhotoSize.Small ? SmallHeight : LargeHeight;

    public static bool TryCreate(Photo small, Photo large, [NotNullWhen(true)] out CatalogPhoto? photo)
    {
        photo = Fits(small, PhotoSize.Small) && Fits(large, PhotoSize.Large) ? new CatalogPhoto(small, large) : null;
        return photo is not null;
    }

    private static bool Fits(Photo photo, PhotoSize size) =>
        photo is { Type: PhotoType.Webp, HasMetadata: false } && photo.Height == HeightOf(size);
}
