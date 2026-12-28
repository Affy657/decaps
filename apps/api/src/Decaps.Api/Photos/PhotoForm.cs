namespace Decaps.Api.Photos;

public sealed record PhotoForm(IFormFile Photo)
{
    public static async ValueTask<PhotoForm?> BindAsync(HttpContext context) =>
        (await context.ReadPhotoFormAsync())?.Files["photo"] is { } photo ? new PhotoForm(photo) : null;
}
