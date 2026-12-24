namespace Decaps.Application.Members;

public abstract record SendLoginCodeResult
{
    private SendLoginCodeResult()
    {
    }

    public sealed record Sent : SendLoginCodeResult;

    public sealed record TooMany(TimeSpan Wait) : SendLoginCodeResult;

    public sealed record NotSent : SendLoginCodeResult;
}
