using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public abstract record EditProfileResult
{
    private EditProfileResult()
    {
    }

    public sealed record Edited(Member Member) : EditProfileResult;

    public sealed record UsernameTaken : EditProfileResult;
}
