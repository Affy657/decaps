namespace Decaps.Application.Members;

public abstract record LoginCodeAnswer
{
    private LoginCodeAnswer()
    {
    }

    public sealed record Allowed : LoginCodeAnswer;

    public sealed record TooMany(TimeSpan Wait) : LoginCodeAnswer;

    public sealed record InvitationUsedUp : LoginCodeAnswer;
}
