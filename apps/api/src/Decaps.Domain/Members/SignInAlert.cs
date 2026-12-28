namespace Decaps.Domain.Members;

public sealed class SignInAlert
{
    public const int MostPerMember = 3;
    public const int MostForEveryone = 10;

    public static readonly TimeSpan Memory = TimeSpan.FromDays(1);

    private SignInAlert()
    {
    }

    public SignInAlertId Id { get; private init; }

    public MemberId? MemberId { get; private init; }

    public DateTimeOffset SentAt { get; private init; }

    public static SignInAlert Send(MemberId member, DateTimeOffset now) => new()
    {
        Id = new SignInAlertId(Guid.CreateVersion7(now)),
        MemberId = member,
        SentAt = now,
    };

    public bool IsAllowedAfter(IReadOnlyCollection<SignInAlert> earlier)
    {
        var remembered = earlier.Where(alert => alert.SentAt > SentAt - Memory).ToList();
        return remembered.Count < MostForEveryone
            && remembered.Count(alert => alert.MemberId == MemberId) < MostPerMember;
    }
}
