using System.Security.Cryptography;
using System.Text;

namespace Decaps.Domain.Members;

public readonly record struct SessionToken(string Value)
{
    private const int ByteCount = 32;

    public static SessionToken Generate() => new(RandomNumberGenerator.GetHexString(ByteCount * 2, lowercase: true));

    public string Hash() => Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(Value)));

    public override string ToString() => nameof(SessionToken);
}
