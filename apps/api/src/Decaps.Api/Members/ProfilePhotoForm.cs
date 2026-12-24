using Decaps.Api.Photos;

namespace Decaps.Api.Members;

public sealed record ProfilePhotoForm(IFormFile Photo)
{
    public static async ValueTask<ProfilePhotoForm?> BindAsync(HttpContext context) =>
        (await context.ReadPhotoFormAsync())?.Files["photo"] is { } photo ? new ProfilePhotoForm(photo) : null;
}
