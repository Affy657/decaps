using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record SecondCheckCodeBody(string Code);

public sealed record SecondCheckResponse(bool IsSetUp, bool IsOpen, int RecoveryCodesLeft)
{
    public static SecondCheckResponse From(AdminKeyState key, AdminProof proof) =>
        new(key.IsSetUp, proof != AdminProof.None, key.RecoveryCodesLeft);
}

public sealed record ProposedKeyResponse(string Secret, Uri Address)
{
    public static ProposedKeyResponse From(ProposedKey key) =>
        new(key.Secret.ToBase32(), key.Secret.ToAddress(key.Account));
}

public sealed record RecoveryCodesResponse(IReadOnlyList<string> Codes);
