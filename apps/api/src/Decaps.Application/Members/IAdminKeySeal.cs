using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IAdminKeySeal
{
    string Seal(AuthenticatorSecret secret, EmailHash email);

    AuthenticatorSecret Open(string sealedSecret, EmailHash email);

    string Hash(RecoveryCode code, EmailHash email);
}
