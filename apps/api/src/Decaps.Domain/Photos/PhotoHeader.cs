using System.Buffers.Binary;

namespace Decaps.Domain.Photos;

internal readonly record struct PhotoHeader(PhotoType Type, int Width, int Height, bool HasMetadata = false)
{
    private const byte JpegMarker = 0xFF;
    private const byte FirstJpegFrame = 0xC0;
    private const byte LastJpegFrame = 0xCF;
    private const int JpegSegmentStart = 2;
    private const int JpegFrameLength = 9;
    private const int WebpChunk = 12;
    private const int WebpLength = 30;
    private const int WebpFlags = 20;
    private const byte WebpMetadata = 0x0C;
    private const int WebpSideMask = 0x3FFF;

    public static PhotoHeader? Read(ReadOnlySpan<byte> content)
    {
        if (content.StartsWith((ReadOnlySpan<byte>)[JpegMarker, 0xD8]))
        {
            return ReadJpeg(content);
        }

        return content.Length >= WebpLength && content.StartsWith("RIFF"u8) && content[8..].StartsWith("WEBP"u8)
            ? ReadWebp(content)
            : null;
    }

    private static PhotoHeader? ReadJpeg(ReadOnlySpan<byte> content)
    {
        var segment = JpegSegmentStart;
        while (segment + JpegFrameLength <= content.Length && content[segment] == JpegMarker)
        {
            if (IsJpegFrame(content[segment + 1]))
            {
                return new PhotoHeader(
                    PhotoType.Jpeg,
                    BinaryPrimitives.ReadUInt16BigEndian(content[(segment + 7)..]),
                    BinaryPrimitives.ReadUInt16BigEndian(content[(segment + 5)..]));
            }

            segment += 2 + BinaryPrimitives.ReadUInt16BigEndian(content[(segment + 2)..]);
        }

        return null;
    }

    private static bool IsJpegFrame(byte marker) =>
        marker is >= FirstJpegFrame and <= LastJpegFrame and not (0xC4 or 0xC8 or 0xCC);

    private static PhotoHeader? ReadWebp(ReadOnlySpan<byte> content)
    {
        var chunk = content[WebpChunk..];
        if (chunk.StartsWith("VP8 "u8))
        {
            return Webp(
                BinaryPrimitives.ReadUInt16LittleEndian(content[26..]) & WebpSideMask,
                BinaryPrimitives.ReadUInt16LittleEndian(content[28..]) & WebpSideMask);
        }

        if (chunk.StartsWith("VP8L"u8))
        {
            var sides = BinaryPrimitives.ReadUInt32LittleEndian(content[21..]);
            return Webp((int)(sides & WebpSideMask) + 1, (int)((sides >> 14) & WebpSideMask) + 1);
        }

        return chunk.StartsWith("VP8X"u8)
            ? Webp(ReadUInt24(content[24..]) + 1, ReadUInt24(content[27..]) + 1) with
            {
                HasMetadata = (content[WebpFlags] & WebpMetadata) != 0,
            }
            : null;
    }

    private static PhotoHeader Webp(int width, int height) => new(PhotoType.Webp, width, height);

    private static int ReadUInt24(ReadOnlySpan<byte> bytes) => bytes[0] | (bytes[1] << 8) | (bytes[2] << 16);
}
