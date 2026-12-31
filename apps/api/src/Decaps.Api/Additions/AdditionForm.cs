using Decaps.Api.Photos;
using Decaps.Domain.Beers;

namespace Decaps.Api.Additions;

public sealed record AdditionForm(
    Guid ScanId,
    string Gtin,
    BeerFormat Format,
    IFormFile Photo,
    string? Name = null,
    Guid? BeerId = null,
    string? Variant = null,
    string? AlcoholByVolume = null,
    string? Origin = null,
    IFormFile? BackPhoto = null)
{
    public static async ValueTask<AdditionForm?> BindAsync(HttpContext context) =>
        await context.ReadPhotoFormAsync() is { } form
        && Guid.TryParse(form["scanId"], out var scanId)
        && EnumNames.TryRead<BeerFormat>(form["format"], out var format)
        && form.Files["photo"] is { } photo
            ? new AdditionForm(
                scanId,
                form["gtin"].ToString(),
                format,
                photo,
                form["name"],
                IdOf(form["beerId"]),
                form["variant"],
                form["alcoholByVolume"],
                form["origin"],
                form.Files["backPhoto"])
            : null;

    private static Guid? IdOf(string? value)
    {
        _ = Guid.TryParse(value, out var id);
        return value is null ? null : id;
    }
}
