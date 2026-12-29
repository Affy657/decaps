using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class AdminKeySeal(KeyedHash hash) : IAdminKeySeal
{
    public string Seal(AuthenticatorSecret secret, EmailHash email) =>
        SealedText.Seal(secret.Bytes.Span, KeyFor(email));

    public AuthenticatorSecret Open(string sealedSecret, EmailHash email) =>
        AuthenticatorSecret.Restore(SealedText.Open(sealedSecret, KeyFor(email)));

    public string Hash(RecoveryCode code, EmailHash email) => hash.Of($"recovery-code:{email.Value}:{code.Value}");

    private byte[] KeyFor(EmailHash email) => Convert.FromHexString(hash.Of($"admin-key:{email.Value}"));
}
