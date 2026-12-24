using System.Diagnostics.CodeAnalysis;

namespace Decaps.Domain.Photos;

public sealed record Photo
{
    public const int MaximumWeight = 2 * 1024 * 1024;
    public const int LongestSide = 1600;

    private Photo(ReadOnlyMemory<byte> content, PhotoHeader header)
    {
        Content = content;
        Type = header.Type;
        Height = header.Height;
        HasMetadata = header.HasMetadata;
    }

    public ReadOnlyMemory<byte> Content { get; }

    public PhotoType Type { get; }

    public int Height { get; }

    public bool HasMetadata { get; }

    public string MediaType => Type == PhotoType.Webp ? "image/webp" : "image/jpeg";

    public static bool TryCreate(ReadOnlyMemory<byte> content, [NotNullWhen(true)] out Photo? photo)
    {
        photo = content.Length <= MaximumWeight
            && PhotoHeader.Read(content.Span) is { } header
            && IsReasonable(header.Width)
            && IsReasonable(header.Height)
                ? new Photo(content, header)
                : null;
        return photo is not null;
    }

    private static bool IsReasonable(int side) => side is > 0 and <= LongestSide;
}
