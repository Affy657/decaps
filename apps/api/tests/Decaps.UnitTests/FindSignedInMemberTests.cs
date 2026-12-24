using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class FindSignedInMemberTests
{
    private static readonly MemberId Adrien = new(Guid.CreateVersion7());
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task Knows_the_member_until_the_session_expires()
    {
        (await FindMemberAsync(expiresAt: Now.AddSeconds(1))).Should().Be(Adrien);
        (await FindMemberAsync(expiresAt: Now)).Should().BeNull();
    }

    [Fact]
    public async Task Knows_nobody_without_a_session()
    {
        (await FindMemberAsync(expiresAt: null)).Should().BeNull();
    }

    [Fact]
    public void Keeps_the_token_out_of_the_database_and_of_the_logs()
    {
        var token = SessionToken.Generate();

        Session.Open(Adrien, token, Now).TokenHash.Should().NotContain(token.Value);
        token.ToString().Should().NotContain(token.Value);
    }

    [Fact]
    public void Never_gives_the_same_token_twice()
    {
        SessionToken.Generate().Should().NotBe(SessionToken.Generate());
    }

    private static Task<MemberId?> FindMemberAsync(DateTimeOffset? expiresAt)
    {
        var token = SessionToken.Generate();
        var session = expiresAt is null ? null : Session.Open(Adrien, token, expiresAt.Value);
        return new FindSignedInMember(new SingleSessionStore(session), new FixedTime(Now))
            .ExecuteAsync(token, TestContext.Current.CancellationToken);
    }

    private sealed class SingleSessionStore(Session? session) : ISessionStore
    {
        public Task<Session?> FindAsync(SessionToken token, CancellationToken cancellationToken) =>
            Task.FromResult(session);
    }
}
