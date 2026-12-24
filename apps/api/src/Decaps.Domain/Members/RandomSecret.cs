using System.Security.Cryptography;
using System.Text;

namespace Decaps.Domain.Members;

internal static class RandomSecret
{
    private const int ByteCount = 32;

    public static string Generate() => RandomNumberGenerator.GetHexString(ByteCount * 2, lowercase: true);

    public static string Hash(string secret) => Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(secret)));
}
