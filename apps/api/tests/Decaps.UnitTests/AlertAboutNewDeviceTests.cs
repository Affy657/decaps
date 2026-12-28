using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class AlertAboutNewDeviceTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 28, 20, 0, 0, TimeSpan.Zero);
    private static readonly SignInDevice Phone = new(DeviceSystem.Iphone, Browser.Safari);
    private readonly InMemoryAccounts _accounts = new();
    private readonly SentAlerts _alerts = new();
    private readonly EmailAddress _email;
    private readonly Member _member;

    public AlertAboutNewDeviceTests()
    {
        EmailAddress.TryCreate("prenom@exemple.fr", out _email);
        _member = SampleMembers.Of("Adrien", _accounts.Hash(_email), MemberLanguage.English);
        _accounts.Members.Add(_member);
    }

    [Fact]
    public async Task Warns_a_member_who_is_signed_in_elsewhere()
    {
        Open(SessionToken.Generate(), Now.AddDays(-3));

        await SignInAsync();

        _alerts.Sent.Should().Equal((_email, Phone, MemberLanguage.English));
    }

    [Fact]
    public async Task Says_nothing_about_the_only_device()
    {
        await SignInAsync();

        _alerts.Sent.Should().BeEmpty();
    }

    [Fact]
    public async Task Forgets_the_devices_whose_session_expired()
    {
        Open(SessionToken.Generate(), Now.AddDays(-180));

        await SignInAsync();

        _alerts.Sent.Should().BeEmpty();
    }

    [Fact]
    public async Task Says_nothing_about_a_browser_that_was_already_signed_in()
    {
        var previous = SessionToken.Generate();
        Open(previous, Now.AddDays(-9));
        Open(SessionToken.Generate(), Now.AddDays(-3));

        await SignInAsync(previous);

        _alerts.Sent.Should().BeEmpty();
    }

    [Fact]
    public async Task Warns_about_a_browser_that_held_the_session_of_someone_else()
    {
        Open(SessionToken.Generate(), Now.AddDays(-3));

        await SignInAsync(SessionToken.Generate());

        _alerts.Sent.Should().ContainSingle();
    }

    [Fact]
    public async Task Leaves_a_suspended_member_alone()
    {
        Open(SessionToken.Generate(), Now.AddDays(-3));
        var offence = new Offence(StrikeReason.OffensiveContent, BeerName: null, IsSerious: true);
        _member.Answer(new Standing(
            [Strike.Give(new StrikeId(Guid.NewGuid()), _member.Id, offence, Now.AddDays(-1))]));

        await SignInAsync();

        _alerts.Sent.Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_a_member_alone_during_the_first_day()
    {
        var firstDay = _member.AdultConfirmedAt.AddDays(1);
        Open(SessionToken.Generate(), _member.AdultConfirmedAt);

        await SignInAsync(at: firstDay.AddSeconds(-1));
        _alerts.Sent.Should().BeEmpty();

        await SignInAsync(at: firstDay);
        _alerts.Sent.Should().ContainSingle();
    }

    private void Open(SessionToken token, DateTimeOffset at) =>
        _accounts.Sessions.Add(Session.OpenAt(at, _member.Id, token, default));

    private Task<OpenSessionResult> SignInAsync(SessionToken? previous = null, DateTimeOffset? at = null) =>
        _accounts.WelcomePerson(_alerts, at ?? Now).ExecuteAsync(
            _member.EmailHash,
            _email,
            new ArrivingBrowser(Phone, previous),
            TestContext.Current.CancellationToken);
}
