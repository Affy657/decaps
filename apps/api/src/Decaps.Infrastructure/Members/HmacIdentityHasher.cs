using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class HmacIdentityHasher(KeyedHash hash) : IIdentityHasher
{
    public EmailHash Hash(EmailAddress email) => new(hash.Of($"email:{email.Value}"));

    public string Hash(EmailHash email, LoginDigits digits) => hash.Of($"code:{email.Value}:{digits.Value}");
}
