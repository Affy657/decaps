using System.Diagnostics.CodeAnalysis;

namespace Decaps.Domain.Photos;

public sealed record Photo
{
    public const int MaximumWeight = 2 * 1024 * 1024;
    public const int LongestSide = 1600;

    private Photo(ReadOnlyMemory<byte> content, PhotoType type)
    {
        Content = content;
        Type = type;
    }

    public ReadOnlyMemory<byte> Content { get; }

    public PhotoType Type { get; }

    public string MediaType => Type == PhotoType.Webp ? "image/webp" : "image/jpeg";

    public static bool TryCreate(ReadOnlyMemory<byte> content, [NotNullWhen(true)] out Photo? photo)
    {
        photo = content.Length <= MaximumWeight
            && PhotoHeader.Read(content.Span) is { } header
            && IsReasonable(header.Width)
            && IsReasonable(header.Height)
                ? new Photo(content, header.Type)
                : null;
        return photo is not null;
    }

    private static bool IsReasonable(int side) => side is > 0 and <= LongestSide;
}
