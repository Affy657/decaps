using System.Buffers;
using System.Buffers.Binary;

namespace Decaps.Domain.Photos;

internal static class JpegMetadata
{
    private const int FirstSegment = 2;
    private const int SegmentHeader = 4;
    private const byte Marker = 0xFF;
    private const byte StartOfScan = 0xDA;
    private const byte FirstDetails = 0xE0;
    private const byte LastDetails = 0xEF;
    private const byte Density = 0xE0;
    private const byte ColorProfile = 0xE2;
    private const byte ColorTransform = 0xEE;
    private const byte Comment = 0xFE;

    public static ReadOnlyMemory<byte> Remove(ReadOnlySpan<byte> content)
    {
        var kept = new ArrayBufferWriter<byte>(content.Length);
        kept.Write(content[..FirstSegment]);
        var rest = content[FirstSegment..];
        while (LengthOfFirstSegment(rest) is { } length && length <= rest.Length)
        {
            if (IsNeededToShow(rest[1]))
            {
                kept.Write(rest[..length]);
            }

            rest = rest[length..];
        }

        kept.Write(rest);
        return kept.WrittenMemory;
    }

    private static bool IsNeededToShow(byte marker) =>
        marker is Density or ColorProfile or ColorTransform or not ((>= FirstDetails and <= LastDetails) or Comment);

    private static int? LengthOfFirstSegment(ReadOnlySpan<byte> rest) =>
        rest.Length >= SegmentHeader && rest[0] == Marker && rest[1] != StartOfScan
            ? 2 + BinaryPrimitives.ReadUInt16BigEndian(rest[2..])
            : null;
}
