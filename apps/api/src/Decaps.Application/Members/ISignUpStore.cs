using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface ISignUpStore
{
    Task<SignUp?> FindAsync(SessionToken token, CancellationToken cancellationToken);

    Task AddAsync(SignUp signUp, CancellationToken cancellationToken);

    Task RemoveAsync(SessionToken token, CancellationToken cancellationToken);
}
