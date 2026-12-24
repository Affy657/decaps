using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class GoogleSignInTests
{
    private const string ScreenKey = "key of the screen";
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    private readonly InMemoryAccounts _accounts = new();
    private readonly InMemoryGoogle _google;

    public GoogleSignInTests()
    {
        EmailAddress.TryCreate("prenom@gmail.com", out var email);
        _google = new InMemoryGoogle(email);
        _accounts.Members.Add(SampleMembers.Of("Adrien", _accounts.Hash(email)));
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

    private string Start() =>
        new StartGoogleSignIn(_google, _google, new FixedTime(Now))
            .Execute(ScreenHash.Of(ScreenKey))
            .AbsolutePath.TrimStart('/');

    private Task<GoogleReturnResult> ReturnAsync(string state, DateTimeOffset now) =>
        new ReceiveGoogleReturn(_google, _google, _google, _accounts, new FixedTime(now))
            .ExecuteAsync("code", state, TestContext.Current.CancellationToken);

    private Task<OpenSessionResult> OpenAsync(ReturnCode code, DateTimeOffset now) =>
        new OpenGoogleSession(
                _google,
                _accounts,
                new NoInvitation(),
                new WelcomePerson(_accounts, _accounts, _accounts, new FixedTime(now)),
                new FixedTime(now))
            .ExecuteAsync(code, ScreenKey, invitation: null, TestContext.Current.CancellationToken);

    private sealed class NoInvitation : IInvitationCheck
    {
        public bool Accepts(string? invitation) => false;
    }
}
