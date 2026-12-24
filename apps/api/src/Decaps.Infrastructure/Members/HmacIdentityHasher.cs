using System.Security.Cryptography;
using System.Text;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed class HmacIdentityHasher(IOptions<SignInOptions> options) : IIdentityHasher
{
    private readonly byte[] _key = Encoding.UTF8.GetBytes(options.Value.EmailHashKey);

    public EmailHash Hash(EmailAddress email) => new(Hash($"email:{email.Value}"));

    public string Hash(EmailHash email, LoginDigits digits) => Hash($"code:{email.Value}:{digits.Value}");

    private string Hash(string content) =>
        Convert.ToHexStringLower(HMACSHA256.HashData(_key, Encoding.UTF8.GetBytes(content)));
}
