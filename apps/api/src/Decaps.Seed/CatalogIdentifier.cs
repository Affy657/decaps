using System.Security.Cryptography;
using System.Text;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Extras;
using Decaps.Domain.Series;

namespace Decaps.Seed;

internal static class CatalogIdentifier
{
    private const int GuidLength = 16;
    private const int VersionByte = 6;
    private const int VariantByte = 8;

    public static BeerId Of(string beer) => new(GuidOf(beer));

    public static BreweryId OfBrewery(string brewery) => new(GuidOf($"brewery {brewery}"));

    public static ExtraId OfExtra(string extra) => new(GuidOf($"extra {extra}"));

    public static SeriesId OfSeries(string series) => new(GuidOf($"series {series}"));

    private static Guid GuidOf(string readableName)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(readableName)).AsSpan(0, GuidLength);
        bytes[VersionByte] = (byte)((bytes[VersionByte] & 0x0F) | 0x80);
        bytes[VariantByte] = (byte)((bytes[VariantByte] & 0x3F) | 0x80);
        return new Guid(bytes, bigEndian: true);
    }
}
