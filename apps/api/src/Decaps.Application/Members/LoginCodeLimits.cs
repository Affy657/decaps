namespace Decaps.Application.Members;

public static class LoginCodeLimits
{
    public static readonly TimeSpan Memory = TimeSpan.FromDays(1);

    private const int MostPerAddress = 5;
    private const int MostPerAddressInMemory = 10;
    private const int MostEmails = 50;

    private static readonly TimeSpan AddressPeriod = TimeSpan.FromHours(1);
    private static readonly TimeSpan Pause = TimeSpan.FromSeconds(30);

    public static bool IsLong(TimeSpan wait) => wait > AddressPeriod;

    public static TimeSpan WaitAfter(LoginCodeHistory history, DateTimeOffset now)
    {
        var recent = history.ForTheAddress.Where(sentAt => sentAt > now - AddressPeriod).ToList();
        var remembered = history.ForTheAddress.Where(sentAt => sentAt > now - Memory).ToList();
        TimeSpan[] waits =
        [
            recent.Count > 0 ? recent.Max() + Pause - now : TimeSpan.Zero,
            recent.Count >= MostPerAddress ? recent.Min() + AddressPeriod - now : TimeSpan.Zero,
            remembered.Count >= MostPerAddressInMemory
                ? remembered.Order().ElementAt(remembered.Count - MostPerAddressInMemory) + Memory - now
                : TimeSpan.Zero,
            history.EmailedToEveryone.Count >= MostEmails
                ? history.EmailedToEveryone.Min() + Memory - now
                : TimeSpan.Zero,
        ];
        return waits.Max();
    }
}
