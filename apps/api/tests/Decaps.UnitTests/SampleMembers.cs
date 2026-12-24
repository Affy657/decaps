using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal static class SampleMembers
{
    public static Member Of(string name, EmailHash email)
    {
        Username.TryCreate(name, out var username);
        return Member.Join(
            username,
            email,
            BadgeColor.Amber,
            MemberLanguage.French,
            new DateTimeOffset(2026, 12, 1, 0, 0, 0, TimeSpan.Zero));
    }
}
