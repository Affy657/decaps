using System.Buffers.Binary;
using System.Text;

namespace Decaps.Tests;

internal static class SamplePhotos
{
    public static byte[] Jpeg(int width, int height, int weight = 0) =>
    [
        0xFF, 0xD8,
        0xFF, 0xE0, 0x00, 0x04, 0x4A, 0x46,
        0xFF, 0xC4, 0x00, 0x04, 0x00, 0x00,
        0xFF, 0xC2, 0x00, 0x0B, 0x08, .. BigEndian(height), .. BigEndian(width), 0x01, 0x01, 0x11, 0x00,
        .. new byte[weight],
    ];

    public static byte[] JpegWithPlace(int width, int height)
    {
        var photo = Jpeg(width, height);
        return [.. photo[..2], 0xFF, 0xE1, 0x00, 0x0D, .. "Exif\0\0place"u8, .. photo[2..]];
    }

    public static byte[] LossyWebp(int width, int height) =>
        Webp("VP8 ", [0x00, 0x00, 0x00, 0x9D, 0x01, 0x2A, .. LittleEndian(width), .. LittleEndian(height)]);

    public static byte[] LosslessWebp(int width, int height)
    {
        var size = new byte[4];
        BinaryPrimitives.WriteUInt32LittleEndian(size, (uint)(width - 1) | ((uint)(height - 1) << 14));
        return Webp("VP8L", [0x2F, .. size, 0x00, 0x00, 0x00, 0x00, 0x00]);
    }

    public static byte[] ExtendedWebp(int width, int height, byte flags = 0) =>
        Webp("VP8X", [flags, 0x00, 0x00, 0x00, .. LittleEndian(width - 1), 0x00, .. LittleEndian(height - 1), 0x00]);

    private static byte[] Webp(string chunk, byte[] data) =>
        [.. "RIFF"u8, 0, 0, 0, 0, .. "WEBP"u8, .. Encoding.ASCII.GetBytes(chunk), 0, 0, 0, 0, .. data];

    private static byte[] BigEndian(int value) => [(byte)(value >> 8), (byte)value];

    private static byte[] LittleEndian(int value) => [(byte)value, (byte)(value >> 8)];
}
