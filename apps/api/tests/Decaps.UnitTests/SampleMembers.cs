using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal static class SampleMembers
{
    public static readonly Member Adrien = Of("Adrien", new EmailHash("adrien"));
    public static readonly Member Lucas = Of("Lucas", new EmailHash("lucas"));
    public static readonly Member Manon = Of("Manon", new EmailHash("manon"));

    public static Member Of(string name, EmailHash email, MemberLanguage language = MemberLanguage.French)
    {
        Username.TryCreate(name, out var username);
        return Member.Join(
            username,
            email,
            BadgeColor.Amber,
            language,
            new DateTimeOffset(2026, 12, 1, 0, 0, 0, TimeSpan.Zero));
    }
}
