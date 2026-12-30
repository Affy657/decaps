using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class EditProfileTests
{
    private readonly InMemoryAccounts _accounts = new();
    private readonly Member _adrien = SampleMembers.Of("Adrien", new EmailHash("adrien"));

    public EditProfileTests() => _accounts.Members.Add(_adrien);

    [Fact]
    public async Task Changes_everything_that_the_member_chose()
    {
        Username.TryCreate("Adri", out var username);
        ProfileDescription.TryCreate("Ambers first.", out var description);

        var edited = await EditAsync(new ProfileChanges(username, BadgeColor.Green, MemberLanguage.English, description));

        edited.Should().BeOfType<EditProfileResult.Edited>().Which.Member.Should().BeSameAs(_adrien);
        _adrien.Username.Should().Be(username);
        _adrien.BadgeColor.Should().Be(BadgeColor.Green);
        _adrien.Language.Should().Be(MemberLanguage.English);
        _adrien.Description.Should().Be(description);
    }

    [Fact]
    public async Task Leaves_alone_what_the_member_did_not_touch()
    {
        ProfileDescription.TryCreate("Ambers first.", out var description);
        await EditAsync(new ProfileChanges(Description: description));

        await EditAsync(new ProfileChanges(BadgeColor: BadgeColor.Green));

        _adrien.Username.Value.Should().Be("Adrien");
        _adrien.Language.Should().Be(MemberLanguage.French);
        _adrien.Description.Should().Be(description);
    }

    [Theory]
    [InlineData("Lucas")]
    [InlineData("privacy")]
    [InlineData("Support")]
    public async Task Keeps_the_profile_when_the_username_is_taken(string name)
    {
        _accounts.Members.Add(SampleMembers.Of("Lucas", new EmailHash("lucas")));
        Username.TryCreate(name, out var username);

        (await EditAsync(new ProfileChanges(username, BadgeColor.Green)))
            .Should().BeOfType<EditProfileResult.UsernameTaken>();

        _adrien.Username.Value.Should().Be("Adrien");
        _adrien.BadgeColor.Should().Be(BadgeColor.Amber);
    }

    [Fact]
    public async Task Leaves_a_member_the_username_chosen_before_it_was_reserved()
    {
        var early = SampleMembers.Of("Support", new EmailHash("early"));
        _accounts.Members.Add(early);

        (await EditAsync(new ProfileChanges(early.Username, BadgeColor.Green), early))
            .Should().BeOfType<EditProfileResult.Edited>();

        early.BadgeColor.Should().Be(BadgeColor.Green);
    }

    private Task<EditProfileResult> EditAsync(ProfileChanges changes, Member? member = null) =>
        new EditProfile(_accounts).ExecuteAsync(
            (member ?? _adrien).Id,
            changes,
            TestContext.Current.CancellationToken);
}
