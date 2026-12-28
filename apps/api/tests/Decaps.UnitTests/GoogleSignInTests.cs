using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class GoogleSignInTests
{
    private const string ScreenKey = "key of the screen";
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    private readonly InMemoryAccounts _accounts = new();
    private readonly KnownAdmins _admins = new();
    private readonly EmailHash _email;
    private readonly InMemoryGoogle _google;
    private readonly SentAlerts _alerts = new();

    public GoogleSignInTests()
    {
        EmailAddress.TryCreate("prenom@gmail.com", out var email);
        _google = new InMemoryGoogle(email);
        _email = _accounts.Hash(email);
        _accounts.Members.Add(SampleMembers.Of("Adrien", _email));
    }

    [Fact]
    public async Task Leaves_ten_minutes_to_choose_an_account()
    {
        var state = Start();

        (await ReturnAsync(state, Now.AddMinutes(10).AddTicks(-1))).Should().BeOfType<GoogleReturnResult.Accepted>();
        (await ReturnAsync(state, Now.AddMinutes(10))).Should().BeOfType<GoogleReturnResult.Refused>();
    }

    [Theory]
    [InlineData(119, typeof(OpenSessionResult.SignedIn))]
    [InlineData(120, typeof(OpenSessionResult.ExpiredCode))]
    public async Task Leaves_two_minutes_to_the_screen_to_open_the_session(int seconds, Type expected)
    {
        var received = (GoogleReturnResult.Accepted)await ReturnAsync(Start(), Now);

        (await OpenAsync(received.Code, Now.AddSeconds(seconds))).Should().BeOfType(expected);
    }

    [Fact]
    public async Task Warns_the_address_of_the_google_account_about_a_new_device()
    {
        await SignInAsync();
        _alerts.Sent.Should().BeEmpty("no other device was signed in");

        await SignInAsync();

        _alerts.Sent.Should().ContainSingle().Which.Email.Value.Should().Be("prenom@gmail.com");
    }

    [Fact]
    public async Task Only_lets_an_admin_create_their_account_without_an_invitation()
    {
        _accounts.Members.Clear();

        (await SignInAsync()).Should().BeOfType<OpenSessionResult.NotInvited>();
        _admins.Emails.Add(_email);
        (await SignInAsync()).Should().BeOfType<OpenSessionResult.ProfileNeeded>();
    }

    private async Task<OpenSessionResult> SignInAsync()
    {
        var received = (GoogleReturnResult.Accepted)await ReturnAsync(Start(), Now);
        return await OpenAsync(received.Code, Now);
    }

    private string Start() =>
        new StartGoogleSignIn(_google, _google, new FixedTime(Now))
            .Execute(ScreenHash.Of(ScreenKey))
            .AbsolutePath.TrimStart('/');

    private Task<GoogleReturnResult> ReturnAsync(string state, DateTimeOffset now) =>
        new ReceiveGoogleReturn(_google, _google, _google, _google, _accounts, new FixedTime(now))
            .ExecuteAsync("code", state, TestContext.Current.CancellationToken);

    private Task<OpenSessionResult> OpenAsync(ReturnCode code, DateTimeOffset now) =>
        new OpenGoogleSession(
                _google,
                _google,
                new PrivateBeta(_accounts, _admins, new NoInvitation()),
                _accounts.WelcomePerson(_alerts, now),
                new FixedTime(now))
            .ExecuteAsync(code, ScreenKey, invitation: null, browser: default, TestContext.Current.CancellationToken);

    private sealed class NoInvitation : IInvitation
    {
        public string Code => string.Empty;

        public bool Accepts(string? invitation) => false;
    }
}
