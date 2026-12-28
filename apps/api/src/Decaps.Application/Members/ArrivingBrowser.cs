using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public readonly record struct ArrivingBrowser(SignInDevice Device, SessionToken? PreviousSession)
{
    public bool IsNewBeside(IReadOnlyCollection<Session> open)
    {
        var previous = PreviousSession?.Hash();
        return open.Count > 0 && open.All(session => session.TokenHash != previous);
    }
}
