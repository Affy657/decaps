using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.UnitTests;

public sealed class FindSignedInMemberTests
{
    private static readonly Member Adrien = SampleMembers.Of("Adrien", new EmailHash("adrien"));
    private static readonly SignInDevice Phone = new(DeviceSystem.Iphone, Browser.Safari);
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    private readonly InMemoryUsage _usage = new();

    [Fact]
    public async Task Knows_the_member_until_the_session_expires()
    {
        (await FindMemberAsync(expiresAt: Now.AddSeconds(1))).Should().Be(new SignedInMember(Adrien.Id, IsSuspended: false, AdminProof.None));
        (await FindMemberAsync(expiresAt: Now)).Should().BeNull();
    }

    [Fact]
    public async Task Knows_how_fresh_the_second_check_of_the_session_is()
    {
        var token = SessionToken.Generate();
        var session = Session.Open(Adrien.Id, token, Now.AddDays(1));
        session.ProveAdmin(Now.AddHours(-1));
        var accounts = new InMemoryAccounts { Members = { Adrien }, Sessions = { session } };

        var member = await new FindSignedInMember(accounts, _usage, new FixedTime(Now))
            .ExecuteAsync(token, Phone, TestContext.Current.CancellationToken);

        member!.AdminProof.Should().Be(AdminProof.Open);
    }

    [Fact]
    public async Task Knows_nobody_without_a_session()
    {
        (await FindMemberAsync(expiresAt: null)).Should().BeNull();
    }

    [Fact]
    public async Task Notes_the_device_and_the_day_of_the_first_use_only()
    {
        var token = SessionToken.Generate();
        var session = Session.OpenAt(Now.AddDays(-1), Adrien.Id, token, device: default);
        var accounts = new InMemoryAccounts { Members = { Adrien }, Sessions = { session } };
        var find = new FindSignedInMember(accounts, _usage, new FixedTime(Now));

        await find.ExecuteAsync(token, Phone, TestContext.Current.CancellationToken);
        await find.ExecuteAsync(token, Phone, TestContext.Current.CancellationToken);

        accounts.KeptUses.Should().ContainSingle().Which.Device.Should().Be(Phone);
        _usage.MemberCounts.Should().Equal(Week.Of(Now));
    }

    [Fact]
    public void Keeps_the_token_out_of_the_database_and_of_the_logs()
    {
        var token = SessionToken.Generate();

        Session.Open(Adrien.Id, token, Now).TokenHash.Should().NotContain(token.Value);
        token.ToString().Should().NotContain(token.Value);
    }

    [Fact]
    public void Never_gives_the_same_token_twice()
    {
        SessionToken.Generate().Should().NotBe(SessionToken.Generate());
    }

    private Task<SignedInMember?> FindMemberAsync(DateTimeOffset? expiresAt)
    {
        var token = SessionToken.Generate();
        var accounts = new InMemoryAccounts { Members = { Adrien } };
        if (expiresAt is { } end)
        {
            accounts.Sessions.Add(Session.Open(Adrien.Id, token, end));
        }

        return new FindSignedInMember(accounts, _usage, new FixedTime(Now))
            .ExecuteAsync(token, Phone, TestContext.Current.CancellationToken);
    }
}
