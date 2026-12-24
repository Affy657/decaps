using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.Features;

namespace Decaps.Api.Additions;

public sealed record AdditionForm(
    Guid ScanId,
    string Gtin,
    BeerFormat Format,
    IFormFile Photo,
    string? Name = null,
    Guid? BeerId = null)
{
    public const int MaximumWeight = Decaps.Domain.Photos.Photo.MaximumWeight + (64 * 1024);

    private static readonly FormOptions KeptInMemory = new()
    {
        MemoryBufferThreshold = MaximumWeight,
        MultipartBodyLengthLimit = MaximumWeight,
    };

    public static async ValueTask<AdditionForm?> BindAsync(HttpContext context) =>
        await ReadAsync(context.Request, context.RequestAborted) is { } form
        && Guid.TryParse(form["scanId"], out var scanId)
        && EnumNames.TryRead<BeerFormat>(form["format"], out var format)
        && form.Files["photo"] is { } photo
            ? new AdditionForm(scanId, form["gtin"].ToString(), format, photo, form["name"], IdOf(form["beerId"]))
            : null;

    private static async Task<IFormCollection?> ReadAsync(HttpRequest request, CancellationToken cancellationToken)
    {
        try
        {
            return request.HasFormContentType ? await request.ReadFormAsync(KeptInMemory, cancellationToken) : null;
        }
        catch (Exception failure) when (failure is InvalidDataException or IOException)
        {
            return null;
        }
    }

    private static Guid? IdOf(string? value)
    {
        _ = Guid.TryParse(value, out var id);
        return value is null ? null : id;
    }
}
