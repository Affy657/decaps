using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public abstract record CreateProfileResult
{
    private CreateProfileResult()
    {
    }

    public sealed record Created(Member Member, SessionToken Token, DateTimeOffset ExpiresAt) : CreateProfileResult;

    public sealed record UsernameTaken : CreateProfileResult;

    public sealed record SignUpExpired : CreateProfileResult;
}
