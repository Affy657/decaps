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
        photo = Prepare(small, PhotoSize.Small) is { } preparedSmall && Prepare(large, PhotoSize.Large) is { } preparedLarge
            ? new CatalogPhoto(preparedSmall, preparedLarge)
            : null;
        return photo is not null;
    }

    private static Photo? Prepare(Photo photo, PhotoSize size) =>
        photo.Height == HeightOf(size) ? photo.WithoutMetadata() : null;
}
