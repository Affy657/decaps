using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public static class LoginCodeLimits
{
    public static readonly TimeSpan Memory = TimeSpan.FromDays(1);

    private const int MostPerVisitor = 5;
    private const int MostPerVisitorInMemory = 10;
    private const int MostPerAddressInMemory = 30;
    private const int MostEmails = 50;
    private const int MostEmailsByInvitation = 30;

    private static readonly TimeSpan VisitorPeriod = TimeSpan.FromHours(1);
    private static readonly TimeSpan Pause = TimeSpan.FromSeconds(30);

    public static bool IsLong(TimeSpan wait) => wait > VisitorPeriod;

    public static LoginCodeAnswer AnswerTo(LoginCode code, LoginCodeHistory history)
    {
        if (WaitAfter(history, code.SentAt) is var wait && wait > TimeSpan.Zero)
        {
            return new LoginCodeAnswer.TooMany(wait);
        }

        return code.IsInvited
            && history.EmailedByInvitation.Count(sentAt => sentAt > code.SentAt - Memory) >= MostEmailsByInvitation
            ? new LoginCodeAnswer.InvitationUsedUp()
            : new LoginCodeAnswer.Allowed();
    }

    private static TimeSpan WaitAfter(LoginCodeHistory history, DateTimeOffset now)
    {
        var recent = history.ForTheVisitor.Where(sentAt => sentAt > now - VisitorPeriod).ToList();
        TimeSpan[] waits =
        [
            recent.Count > 0 ? recent.Max() + Pause - now : TimeSpan.Zero,
            recent.Count >= MostPerVisitor ? recent.Min() + VisitorPeriod - now : TimeSpan.Zero,
            WaitUntilFewerThan(MostPerVisitorInMemory, history.ForTheVisitor, now),
            WaitUntilFewerThan(MostPerAddressInMemory, history.ForTheAddress, now),
            WaitUntilFewerThan(MostEmails, history.EmailedToEveryone, now),
        ];
        return waits.Max();
    }

    private static TimeSpan WaitUntilFewerThan(int most, IReadOnlyList<DateTimeOffset> sent, DateTimeOffset now)
    {
        var remembered = sent.Where(sentAt => sentAt > now - Memory).Order().ToList();
        return remembered.Count >= most ? remembered[^most] + Memory - now : TimeSpan.Zero;
    }
}
