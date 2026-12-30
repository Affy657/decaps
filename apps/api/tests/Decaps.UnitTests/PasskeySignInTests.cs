using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.UnitTests;

public sealed class PasskeySignInTests
{
    private const string Credential = "credential";
    private static readonly DateTimeOffset Now = new(2026, 12, 30, 20, 0, 0, TimeSpan.Zero);

    private readonly InMemoryAccounts _accounts = new();
    private readonly InMemoryPasskeys _passkeys = new();
    private readonly SentAlerts _alerts = new();
    private readonly Member _member = SampleMembers.Of("Adrien", new EmailHash("adrien"));

    public PasskeySignInTests()
    {
        _accounts.Members.Add(_member);
        _passkeys.Passkeys.Add(SamplePasskeys.Of(_member.Id, Credential, Now.AddDays(-1)));
    }

    [Fact]
    public async Task Opens_the_session_of_its_member()
    {
        var iphone = new SignInDevice(DeviceSystem.Iphone, Browser.Safari);

        var opened = (await OpenAsync(Start(), Now, new ArrivingBrowser(iphone, null)))
            .Should().BeOfType<OpenSessionResult.SignedIn>().Subject;

        var session = _accounts.Sessions.Should().ContainSingle().Subject;
        session.MemberId.Should().Be(_member.Id);
        session.TokenHash.Should().Be(opened.Token.Hash());
        session.Device.Should().Be(iphone);
        opened.ExpiresAt.Should().Be(session.ExpiresAt);
        _accounts.Usage.MemberCounts.Should().Equal(Week.Of(Now));
        _passkeys.Passkeys[0].LastUsedOn.Should().Be(new DateOnly(2026, 12, 30));
    }

    [Theory]
    [InlineData(299, typeof(OpenSessionResult.SignedIn))]
    [InlineData(300, typeof(OpenSessionResult.PasskeyRefused))]
    public async Task Leaves_five_minutes_to_answer(int seconds, Type expected) =>
        (await OpenAsync(Start(), Now.AddSeconds(seconds))).Should().BeOfType(expected);

    [Fact]
    public async Task Refuses_an_answer_sent_twice()
    {
        var challenge = Start();
        await OpenAsync(challenge, Now);

        (await OpenAsync(challenge, Now.AddSeconds(1))).Should().BeOfType<OpenSessionResult.PasskeyRefused>();
        _accounts.Sessions.Should().ContainSingle();
    }

    [Fact]
    public async Task Refuses_an_answer_that_another_one_overtakes()
    {
        _passkeys.IsUsedMeanwhile = true;

        (await OpenAsync(Start(), Now)).Should().BeOfType<OpenSessionResult.PasskeyRefused>();
        _accounts.Sessions.Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_a_challenge_that_it_did_not_give()
    {
        (await OpenAsync("made up", Now)).Should().BeOfType<OpenSessionResult.PasskeyRefused>();
    }

    [Fact]
    public async Task Refuses_the_challenge_of_a_creation()
    {
        var challenge = _passkeys.Seal(_passkeys.HandleOf(_member.Id), Now);

        (await OpenAsync(challenge, Now)).Should().BeOfType<OpenSessionResult.PasskeyRefused>();
    }

    [Fact]
    public async Task Refuses_a_forged_signature()
    {
        _passkeys.IsForged = true;

        (await OpenAsync(Start(), Now)).Should().BeOfType<OpenSessionResult.PasskeyRefused>();
        _passkeys.Passkeys[0].LastUsedOn.Should().BeNull();
    }

    [Fact]
    public async Task Tells_a_deleted_passkey_from_a_refused_one()
    {
        _passkeys.Passkeys.Clear();

        (await OpenAsync(Start(), Now)).Should().BeOfType<OpenSessionResult.UnknownPasskey>();
    }

    private string Start() => new StartPasskeySignIn(_passkeys, new FixedTime(Now)).Execute();

    private Task<OpenSessionResult> OpenAsync(string challenge, DateTimeOffset now, ArrivingBrowser browser = default) =>
        new OpenPasskeySession(
                _passkeys,
                _passkeys,
                _passkeys,
                _accounts.WelcomeMember(_alerts, now),
                new FixedTime(now))
            .ExecuteAsync(
                new PasskeyProof(SamplePasskeys.Id(Credential), challenge, "authenticator data", "signature", "handle"),
                browser,
                TestContext.Current.CancellationToken);
}
