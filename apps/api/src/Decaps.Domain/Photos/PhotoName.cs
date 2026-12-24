using System.Security.Cryptography;

namespace Decaps.Domain.Photos;

public readonly record struct PhotoName(string Value)
{
    private const int ByteCount = 16;

    public static PhotoName Generate() => new(RandomNumberGenerator.GetHexString(ByteCount * 2, lowercase: true));
}
