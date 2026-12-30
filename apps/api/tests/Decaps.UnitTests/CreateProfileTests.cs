using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.UnitTests;

public sealed class CreateProfileTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);
    private static readonly EmailHash Email = new("hash");
    private readonly InMemoryAccounts _accounts = new();
    private readonly InMemoryUsage _usage = new();

    [Fact]
    public async Task Turns_a_sign_up_into_a_member_who_is_signed_in()
    {
        var signUp = Start(expiresAt: Now.AddSeconds(1));

        var created = (await CreateAsync(signUp, "Adrien")).Should().BeOfType<CreateProfileResult.Created>().Subject;

        var member = _accounts.Members.Should().ContainSingle().Subject;
        member.Username.Value.Should().Be("Adrien");
        member.EmailHash.Should().Be(Email);
        member.BadgeColor.Should().Be(BadgeColor.Green);
        member.Language.Should().Be(MemberLanguage.English);
        member.AdultConfirmedAt.Should().Be(Now);
        var session = _accounts.Sessions.Should().ContainSingle().Subject;
        session.MemberId.Should().Be(member.Id);
        session.TokenHash.Should().Be(created.Token.Hash());
        session.ExpiresAt.Should().Be(created.ExpiresAt).And.Be(Now.AddDays(180));
        created.Token.Should().NotBe(signUp);
        created.Member.Should().BeSameAs(member);
        _usage.MemberCounts.Should().Equal(Week.Of(Now));
    }

    [Fact]
    public async Task Lets_the_person_choose_again_when_the_username_is_taken()
    {
        _accounts.Members.Add(SampleMembers.Of("Lucas", new EmailHash("another")));
        var signUp = Start(expiresAt: Now.AddMinutes(1));

        (await CreateAsync(signUp, "Lucas")).Should().BeOfType<CreateProfileResult.UsernameTaken>();
        (await CreateAsync(signUp, "Lucie")).Should().BeOfType<CreateProfileResult.Created>();
    }

    [Theory]
    [InlineData("app")]
    [InlineData("API")]
    [InlineData("Privacy")]
    [InlineData("sw.js")]
    [InlineData("Décaps.Support")]
    public async Task Keeps_the_addresses_and_the_names_of_the_app_out_of_the_usernames(string name)
    {
        (await CreateAsync(Start(expiresAt: Now.AddMinutes(1)), name)).Should()
            .BeOfType<CreateProfileResult.UsernameTaken>();
    }

    [Fact]
    public async Task Asks_to_sign_in_again_once_the_sign_up_is_over()
    {
        (await CreateAsync(Start(expiresAt: Now), "Adrien")).Should().BeOfType<CreateProfileResult.SignUpExpired>();
        (await CreateAsync(SessionToken.Generate(), "Adrien")).Should().BeOfType<CreateProfileResult.SignUpExpired>();

        _accounts.Members.Should().BeEmpty();
        _usage.MemberCounts.Should().BeEmpty();
    }

    private SessionToken Start(DateTimeOffset expiresAt)
    {
        var token = SessionToken.Generate();
        _accounts.SignUps.Add(SignUp.Start(Email, token, expiresAt));
        return token;
    }

    private Task<CreateProfileResult> CreateAsync(SessionToken token, string name)
    {
        Username.TryCreate(name, out var username).Should().BeTrue();
        return new CreateProfile(_accounts, _accounts, _usage, new FixedTime(Now)).ExecuteAsync(
            token,
            new NewProfile(username, BadgeColor.Green, MemberLanguage.English),
            device: default,
            TestContext.Current.CancellationToken);
    }
}
