using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public abstract record GoogleReturnResult
{
    private GoogleReturnResult()
    {
    }

    public sealed record Accepted(ReturnCode Code) : GoogleReturnResult;

    public sealed record UnmanagedAddress : GoogleReturnResult;

    public sealed record Refused : GoogleReturnResult;
}
