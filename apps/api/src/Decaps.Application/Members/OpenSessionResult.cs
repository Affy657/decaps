using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public abstract record OpenSessionResult
{
    private OpenSessionResult()
    {
    }

    public sealed record SignedIn(SessionToken Token, DateTimeOffset ExpiresAt) : OpenSessionResult;

    public sealed record ProfileNeeded(SessionToken Token, DateTimeOffset ExpiresAt) : OpenSessionResult;

    public sealed record WrongCode : OpenSessionResult;

    public sealed record ExpiredCode : OpenSessionResult;

    public sealed record NotInvited : OpenSessionResult;

    public sealed record Excluded : OpenSessionResult;

    public sealed record UnknownPasskey : OpenSessionResult;

    public sealed record PasskeyRefused : OpenSessionResult;
}
