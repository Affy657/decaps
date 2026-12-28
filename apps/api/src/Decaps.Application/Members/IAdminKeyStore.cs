using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IAdminKeyStore
{
    Task<AdminKey?> FindAsync(EmailHash email, CancellationToken cancellationToken);

    Task<TResult> ChangeAsync<TResult>(
        EmailHash email,
        Func<AdminKey, TResult> change,
        CancellationToken cancellationToken);

    Task ForgetAllAsync(CancellationToken cancellationToken);
}
