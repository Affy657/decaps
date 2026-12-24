using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class CloseSession(ISessionStore sessions, ISignUpStore signUps)
{
    public async Task ExecuteAsync(SessionToken token, CancellationToken cancellationToken)
    {
        await sessions.RemoveAsync(token, cancellationToken);
        await signUps.RemoveAsync(token, cancellationToken);
    }
}
