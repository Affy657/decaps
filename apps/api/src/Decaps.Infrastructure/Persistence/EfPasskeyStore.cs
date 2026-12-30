using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfPasskeyStore(DecapsDbContext context) : IPasskeyStore
{
    public Task<Passkey?> FindAsync(CredentialId credential, CancellationToken cancellationToken) =>
        context.Passkeys.AsNoTracking()
            .SingleOrDefaultAsync(passkey => passkey.CredentialId == credential, cancellationToken);

    public async Task<IReadOnlyList<Passkey>> ReadOwnAsync(MemberId member, CancellationToken cancellationToken) =>
        await context.Passkeys
            .Where(passkey => passkey.MemberId == member)
            .OrderByDescending(passkey => passkey.CreatedAt)
            .AsNoTracking()
            .ToListAsync(cancellationToken);

    public Task<PasskeyCreation> AddAsync(Passkey passkey, CancellationToken cancellationToken) =>
        context.InTransactionAsync(
            async cancelled =>
            {
                await context.LockAsync(passkey.MemberId, cancelled);
                if (await context.Passkeys.CountAsync(kept => kept.MemberId == passkey.MemberId, cancelled)
                    >= Passkey.MostPerMember)
                {
                    return PasskeyCreation.TooMany;
                }

                context.Passkeys.Add(passkey);
                return await context.TrySaveChangesAsync(cancelled) ? PasskeyCreation.Created : PasskeyCreation.Refused;
            },
            created => created is PasskeyCreation.Created,
            cancellationToken);

    public async Task<bool> TryKeepUseAsync(Passkey passkey, CancellationToken cancellationToken) =>
        await context.Passkeys
            .Where(kept => kept.Id == passkey.Id)
            .Where(kept => kept.LastChallengeAt == null || kept.LastChallengeAt < passkey.LastChallengeAt)
            .ExecuteUpdateAsync(
                change => change
                    .SetProperty(kept => kept.LastChallengeAt, passkey.LastChallengeAt)
                    .SetProperty(kept => kept.SignCount, passkey.SignCount)
                    .SetProperty(kept => kept.LastUsedOn, passkey.LastUsedOn),
                cancellationToken) == 1;

    public async Task<bool> RemoveAsync(MemberId member, PasskeyId id, CancellationToken cancellationToken) =>
        await context.Passkeys
            .Where(passkey => passkey.MemberId == member && passkey.Id == id)
            .ExecuteDeleteAsync(cancellationToken) == 1;
}
