using Decaps.Api.Photos;
using Decaps.Domain.Beers;

namespace Decaps.Api.Extras;

public sealed record ExtraForm(string Gtin, string Name, BeerFormat Format, IFormFile Photo)
{
    public static async ValueTask<ExtraForm?> BindAsync(HttpContext context) =>
        await context.ReadPhotoFormAsync() is { } form
        && EnumNames.TryRead<BeerFormat>(form["format"], out var format)
        && form.Files["photo"] is { } photo
            ? new ExtraForm(form["gtin"].ToString(), form["name"].ToString(), format, photo)
            : null;
}
