using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IPasskeyStore
{
    Task<Passkey?> FindAsync(CredentialId credential, CancellationToken cancellationToken);

    Task<IReadOnlyList<Passkey>> ReadOwnAsync(MemberId member, CancellationToken cancellationToken);

    Task<PasskeyCreation> AddAsync(Passkey passkey, CancellationToken cancellationToken);

    Task<bool> TryKeepUseAsync(Passkey passkey, CancellationToken cancellationToken);

    Task<bool> RemoveAsync(MemberId member, PasskeyId id, CancellationToken cancellationToken);
}
