namespace Decaps.Application.Members;

public abstract record SendLoginCodeResult
{
    private SendLoginCodeResult()
    {
    }

    public sealed record Sent(bool MembersOnly) : SendLoginCodeResult;

    public sealed record TooMany(TimeSpan Wait) : SendLoginCodeResult;

    public sealed record NotSent : SendLoginCodeResult;
}
