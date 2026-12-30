using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.UnitTests;

public sealed class OpenSessionTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);
    private static readonly SignInDevice Phone = new(DeviceSystem.Iphone, Browser.Safari);
    private readonly InMemoryAccounts _accounts = new();
    private readonly EmailAddress _email;
    private readonly EmailHash _hash;

    public OpenSessionTests()
    {
        EmailAddress.TryCreate("prenom@exemple.fr", out _email);
        _hash = _accounts.Hash(_email);
    }

    [Fact]
    public async Task Opens_the_session_of_a_member_for_half_a_year()
    {
        var member = SampleMembers.Of("Adrien", _hash);
        _accounts.Members.Add(member);
        Keep("123456");

        var opened = (await OpenAsync("123456")).Should().BeOfType<OpenSessionResult.SignedIn>().Subject;

        var session = _accounts.Sessions.Should().ContainSingle().Subject;
        session.MemberId.Should().Be(member.Id);
        session.Device.Should().Be(Phone);
        session.TokenHash.Should().Be(opened.Token.Hash());
        session.ExpiresAt.Should().Be(Now.AddDays(180));
        opened.ExpiresAt.Should().Be(session.ExpiresAt);
        _accounts.Usage.MemberCounts.Should().Equal(Week.Of(Now));
    }

    [Fact]
    public async Task Gives_someone_new_half_an_hour_to_create_a_profile()
    {
        Keep("123456");

        var needed = (await OpenAsync("123456")).Should().BeOfType<OpenSessionResult.ProfileNeeded>().Subject;

        var signUp = _accounts.SignUps.Should().ContainSingle().Subject;
        signUp.EmailHash.Should().Be(_hash);
        signUp.TokenHash.Should().Be(needed.Token.Hash());
        signUp.ExpiresAt.Should().Be(Now.AddMinutes(30));
        _accounts.Sessions.Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_an_address_until_its_exclusion_ends()
    {
        _accounts.Exclusions.Add(Exclusion.Of(SampleMembers.Of("Adrien", _hash), Now.AddYears(-1).AddSeconds(1)));
        Keep("123456");

        (await OpenAsync("123456")).Should().BeOfType<OpenSessionResult.Excluded>();
        _accounts.SignUps.Should().BeEmpty();

        _accounts.Codes.Clear();
        _accounts.Exclusions.Clear();
        _accounts.Exclusions.Add(Exclusion.Of(SampleMembers.Of("Adrien", _hash), Now.AddYears(-1)));
        Keep("654321");

        (await OpenAsync("654321")).Should().BeOfType<OpenSessionResult.ProfileNeeded>();
    }

    [Fact]
    public async Task Accepts_a_code_only_once()
    {
        Keep("123456");
        await OpenAsync("123456");

        (await OpenAsync("123456")).Should().BeOfType<OpenSessionResult.ExpiredCode>();
    }

    [Fact]
    public async Task Forgets_the_code_on_the_fifth_mistake()
    {
        Keep("123456");
        for (var mistake = 1; mistake < 5; mistake++)
        {
            (await OpenAsync("654321")).Should().BeOfType<OpenSessionResult.WrongCode>();
        }

        (await OpenAsync("654321")).Should().BeOfType<OpenSessionResult.ExpiredCode>();
        (await OpenAsync("123456")).Should().BeOfType<OpenSessionResult.ExpiredCode>();
    }

    [Fact]
    public async Task Refuses_a_code_after_ten_minutes()
    {
        Keep("123456", sentAt: Now.AddMinutes(-10));

        (await OpenAsync("123456")).Should().BeOfType<OpenSessionResult.ExpiredCode>();
    }

    [Fact]
    public async Task Only_accepts_the_last_code_sent()
    {
        Keep("111111", sentAt: Now.AddMinutes(-2));
        Keep("222222", sentAt: Now.AddMinutes(-1));

        (await OpenAsync("111111")).Should().BeOfType<OpenSessionResult.WrongCode>();
        (await OpenAsync("222222")).Should().BeOfType<OpenSessionResult.ProfileNeeded>();
    }

    [Fact]
    public async Task Gives_each_screen_its_own_code_and_attempts()
    {
        Keep("111111", sentAt: Now.AddMinutes(-2), screen: "phone");
        Keep("222222", sentAt: Now.AddMinutes(-1), screen: "stranger");
        for (var mistake = 0; mistake < 5; mistake++)
        {
            await OpenAsync("333333", "stranger");
        }

        (await OpenAsync("111111", "stranger")).Should().BeOfType<OpenSessionResult.ExpiredCode>();
        (await OpenAsync("111111")).Should().BeOfType<OpenSessionResult.ExpiredCode>();
        (await OpenAsync("111111", "phone")).Should().BeOfType<OpenSessionResult.ProfileNeeded>();
    }

    [Fact]
    public async Task Refuses_a_code_that_never_left_by_email()
    {
        Keep("123456", isEmailed: false);

        (await OpenAsync("123456")).Should().BeOfType<OpenSessionResult.WrongCode>();

        _accounts.SignUps.Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_a_code_that_was_never_asked_for()
    {
        (await OpenAsync("123456")).Should().BeOfType<OpenSessionResult.ExpiredCode>();
    }

    private void Keep(string value, DateTimeOffset? sentAt = null, bool isEmailed = true, string? screen = null) =>
        _accounts.Codes.Add(LoginCode.Send(
            _hash,
            _accounts.Hash(_hash, Digits(value)),
            sentAt ?? Now,
            isEmailed,
            origin: new LoginCodeOrigin(screen is null ? null : ScreenHash.Of(screen), Visitor: null)));

    private Task<OpenSessionResult> OpenAsync(string value, string? screenKey = null) =>
        new OpenSession(
                _accounts,
                _accounts.WelcomePerson(new SentAlerts(), Now),
                _accounts,
                new FixedTime(Now))
            .ExecuteAsync(
                _email,
                Digits(value),
                screenKey,
                new ArrivingBrowser(Phone, PreviousSession: null),
                TestContext.Current.CancellationToken);

    private static LoginDigits Digits(string value)
    {
        LoginDigits.TryCreate(value, out var digits).Should().BeTrue();
        return digits;
    }
}
