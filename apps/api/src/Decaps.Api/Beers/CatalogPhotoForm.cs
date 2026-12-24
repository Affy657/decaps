using Decaps.Api.Photos;
using Decaps.Domain.Photos;

namespace Decaps.Api.Beers;

public sealed record CatalogPhotoForm(IFormFile Small, IFormFile Large)
{
    public static async ValueTask<CatalogPhotoForm?> BindAsync(HttpContext context) =>
        (await context.ReadPhotoFormAsync())?.Files is { } files && files["small"] is { } small && files["large"] is { } large
            ? new CatalogPhotoForm(small, large)
            : null;

    public async Task<CatalogPhoto?> ReadPhotoAsync(CancellationToken cancellationToken) =>
        await Small.ReadPhotoAsync(cancellationToken) is { } small
        && await Large.ReadPhotoAsync(cancellationToken) is { } large
        && CatalogPhoto.TryCreate(small, large, out var photo)
            ? photo
            : null;
}
