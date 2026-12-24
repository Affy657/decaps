using System.Security.Cryptography;
using System.Text;
using Decaps.Domain.Beers;

namespace Decaps.Seed;

internal static class CatalogIdentifier
{
    private const int GuidLength = 16;
    private const int VersionByte = 6;
    private const int VariantByte = 8;

    public static BeerId Of(string readableName)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(readableName)).AsSpan(0, GuidLength);
        bytes[VersionByte] = (byte)((bytes[VersionByte] & 0x0F) | 0x80);
        bytes[VariantByte] = (byte)((bytes[VariantByte] & 0x3F) | 0x80);
        return new BeerId(new Guid(bytes, bigEndian: true));
    }
}
