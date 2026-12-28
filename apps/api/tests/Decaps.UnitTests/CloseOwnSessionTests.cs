using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class CloseOwnSessionTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 28, 20, 0, 0, TimeSpan.Zero);
    private static readonly Member Adrien = SampleMembers.Of("Adrien", new EmailHash("adrien"));
    private static readonly Member Lucas = SampleMembers.Of("Lucas", new EmailHash("lucas"));

    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas } };

    [Fact]
    public async Task Closes_the_chosen_session_only()
    {
        var lost = Open(Adrien, Now);
        var kept = Open(Adrien, Now);

        (await CloseAsync(lost.Id)).Should().BeTrue();

        _accounts.Sessions.Should().ContainSingle().Which.Should().Be(kept);
    }

    [Fact]
    public async Task Leaves_the_session_of_someone_else()
    {
        var other = Open(Lucas, Now);

        (await CloseAsync(other.Id)).Should().BeFalse();

        _accounts.Sessions.Should().ContainSingle();
    }

    [Fact]
    public async Task Does_not_find_a_session_that_expired()
    {
        var expired = Open(Adrien, Now.AddDays(-180));

        (await CloseAsync(expired.Id)).Should().BeFalse();
    }

    private Session Open(Member member, DateTimeOffset at)
    {
        var session = Session.OpenAt(at, member.Id, SessionToken.Generate(), default);
        _accounts.Sessions.Add(session);
        return session;
    }

    private Task<bool> CloseAsync(SessionId session) =>
        new CloseOwnSession(_accounts, new FixedTime(Now))
            .ExecuteAsync(Adrien.Id, session, TestContext.Current.CancellationToken);
}
