using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed class KeyedHash(IOptions<SignInOptions> options)
{
    private readonly byte[] _key = Encoding.UTF8.GetBytes(options.Value.EmailHashKey);

    public string Of(string content) =>
        Convert.ToHexStringLower(HMACSHA256.HashData(_key, Encoding.UTF8.GetBytes(content)));
}
