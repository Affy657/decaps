using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.Features;

namespace Decaps.Api.Photos;

public static class SentPhotos
{
    public const int MaximumWeight = Photo.MaximumWeight + WeightOfFields;

    public const int MaximumWeightOfBothSides = (2 * Photo.MaximumWeight) + WeightOfFields;

    private const int WeightOfFields = 64 * 1024;

    private static readonly FormOptions KeptInMemory = new()
    {
        MemoryBufferThreshold = MaximumWeight,
        MultipartBodyLengthLimit = MaximumWeight,
    };

    public static async Task<IFormCollection?> ReadPhotoFormAsync(this HttpContext context)
    {
        try
        {
            return context.Request.HasFormContentType
                ? await context.Request.ReadFormAsync(KeptInMemory, context.RequestAborted)
                : null;
        }
        catch (Exception failure) when (failure is InvalidDataException or IOException)
        {
            return null;
        }
    }

    public static async Task<Photo?> ReadPhotoAsync(this IFormFile file, CancellationToken cancellationToken)
    {
        var content = new byte[file.Length];
        await using var sent = file.OpenReadStream();
        await sent.ReadExactlyAsync(content, cancellationToken);
        return Photo.TryCreate(content, out var photo) ? photo.WithoutMetadata() : null;
    }
}
