using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

public sealed class ReportTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 18, 0, 0, TimeSpan.Zero);
    private static readonly MemberId Reporter = new(Guid.CreateVersion7(Now));

    [Theory]
    [InlineData(ReportSubject.Photo, "a")]
    [InlineData(ReportSubject.Username, "Hugo")]
    [InlineData(ReportSubject.Description, "Ambers first.")]
    public void Keeps_what_the_member_showed(ReportSubject subject, string content)
    {
        var hugo = Hugo();

        var report = Report.Open(Reporter, hugo, subject, Now);

        report.Should().NotBeNull();
        report.Content.Should().Be(content);
        report.ReportedMemberId.Should().Be(hugo.Id);
        report.ReportedAt.Should().Be(Now);
    }

    [Theory]
    [InlineData(ReportSubject.Photo)]
    [InlineData(ReportSubject.Description)]
    public void Reports_nothing_when_the_member_shows_nothing(ReportSubject subject)
    {
        Report.Open(Reporter, SampleMembers.Of("Hugo", new EmailHash("hugo")), subject, Now).Should().BeNull();
    }

    [Theory]
    [InlineData(ReportSubject.Photo)]
    [InlineData(ReportSubject.Username)]
    [InlineData(ReportSubject.Description)]
    public void Takes_back_only_what_was_reported(ReportSubject subject)
    {
        var hugo = Hugo();
        var before = Contents(hugo);
        var report = Report.Open(Reporter, hugo, subject, Now)!;

        report.IsShownBy(hugo).Should().BeTrue();
        hugo.TakeBack(subject);

        report.IsShownBy(hugo).Should().BeFalse();
        Contents(hugo).Where(content => content.Key != subject)
            .Should().Equal(before.Where(content => content.Key != subject));
    }

    [Theory]
    [InlineData(MemberLanguage.French, "membre")]
    [InlineData(MemberLanguage.English, "member")]
    public void Gives_a_neutral_name_in_the_language_of_the_member(MemberLanguage language, string beginning)
    {
        var name = Username.Neutral(language);

        name.Value.Should().MatchRegex($"^{beginning}[0-9]{{6}}$");
        Username.TryCreate(name.Value, out _).Should().BeTrue();
    }

    private static Member Hugo()
    {
        var hugo = SampleMembers.Of("Hugo", new EmailHash("hugo"));
        ProfileDescription.TryCreate("Ambers first.", out var description);
        hugo.Edit(hugo.Username, hugo.BadgeColor, hugo.Language, description, hugo.IsInWorldLeaderboard);
        hugo.Show(ProfilePhoto.Announce(new PhotoName("a"), DateTimeOffset.UnixEpoch));
        return hugo;
    }

    private static Dictionary<ReportSubject, string?> Contents(Member member) =>
        Enum.GetValues<ReportSubject>().ToDictionary(subject => subject, member.ContentOf);
}
