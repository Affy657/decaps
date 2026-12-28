using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface ISignInAlertStore
{
    Task<bool> AddUnlessTooManyAsync(SignInAlert alert, CancellationToken cancellationToken);
}
