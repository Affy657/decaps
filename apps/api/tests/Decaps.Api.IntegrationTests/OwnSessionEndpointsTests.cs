using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class OwnSessionEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string Iphone =
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";

    private static readonly DateTimeOffset Now = TimeProvider.System.GetUtcNow();
    private static readonly SignInDevice Computer = new(DeviceSystem.Windows, Browser.Firefox);

    private readonly string _name = $"Owner{Guid.CreateVersion7().ToString("N")[^8..]}";

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private static DateOnly Today => DateOnly.FromDateTime(TimeProvider.System.GetUtcNow().UtcDateTime);

    [Fact]
    public async Task Shows_this_device_then_the_ones_used_last()
    {
        using var phone = await api.CreateMemberClientAsync(name: _name);
        await OpenAsync(Now.AddDays(-9), new SignInDevice(DeviceSystem.Android, Browser.Chrome));
        await OpenAsync(Now.AddDays(-3), Computer);
        await OpenAsync(Now.AddDays(-180), Computer);

        var sessions = await ReadAsync(phone);

        sessions.Select(session => (session.System, session.Browser, session.IsCurrent)).Should().Equal(
            (null, null, true),
            (DeviceSystem.Windows, Browser.Firefox, false),
            (DeviceSystem.Android, Browser.Chrome, false));
        sessions[1].LastUsedOn.Should().Be(Today.AddDays(-3));
        sessions[1].OpenedAt.Should().BeCloseTo(Now.AddDays(-3), TimeSpan.FromSeconds(1));
    }

    [Fact]
    public async Task Disconnects_another_device_at_once()
    {
        using var phone = await api.CreateMemberClientAsync(name: _name);
        using var computer = api.CreateClientWithSession((await OpenAsync(Now, Computer)).Value);
        (await ReadAsync(computer)).Should().HaveCount(2);

        var other = (await ReadAsync(phone)).Single(session => !session.IsCurrent);
        using var closed = await CloseAsync(phone, other.Id);
        using var closedTwice = await CloseAsync(phone, other.Id);
        using var refused = await computer.GetAsync(new Uri("/me", UriKind.Relative), Cancelled);

        closed.StatusCode.Should().Be(HttpStatusCode.NoContent);
        closedTwice.StatusCode.Should().Be(HttpStatusCode.NotFound);
        refused.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await ReadAsync(phone)).Should().ContainSingle();
    }

    [Fact]
    public async Task Leaves_the_session_of_another_member_open()
    {
        using var phone = await api.CreateMemberClientAsync(name: _name);
        using var stranger = await api.CreateMemberClientAsync(name: $"{_name}2");
        var theirs = (await ReadAsync(stranger)).Should().ContainSingle().Subject;

        using var refused = await CloseAsync(phone, theirs.Id);

        refused.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await ReadAsync(stranger)).Should().ContainSingle();
    }

    [Fact]
    public async Task Disconnects_every_other_device_at_once()
    {
        using var phone = await api.CreateMemberClientAsync(name: _name);
        using var stranger = await api.CreateMemberClientAsync(name: $"{_name}2");
        using var computer = api.CreateClientWithSession((await OpenAsync(Now, Computer)).Value);
        await OpenAsync(Now.AddDays(-3), Computer);

        using var closed = await phone.DeleteAsync(new Uri("/me/sessions", UriKind.Relative), Cancelled);
        using var refused = await computer.GetAsync(new Uri("/me", UriKind.Relative), Cancelled);

        closed.StatusCode.Should().Be(HttpStatusCode.NoContent);
        refused.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await ReadAsync(phone)).Should().ContainSingle().Which.IsCurrent.Should().BeTrue();
        (await ReadAsync(stranger)).Should().ContainSingle();
    }

    [Fact]
    public async Task Learns_the_device_of_a_session_opened_before_it_was_kept()
    {
        using var phone = await api.CreateMemberClientAsync(name: _name);
        await api.InDatabaseAsync(context => Own(context)
            .ExecuteUpdateAsync(change => change.SetProperty(session => session.LastUsedOn, (DateOnly?)null), Cancelled));
        phone.DefaultRequestHeaders.UserAgent.ParseAdd(Iphone);

        var session = (await ReadAsync(phone)).Should().ContainSingle().Subject;

        session.System.Should().Be(DeviceSystem.Iphone);
        session.Browser.Should().Be(Browser.Safari);
        session.LastUsedOn.Should().Be(Today);
    }

    [Fact]
    public async Task Keeps_the_ten_sessions_used_last()
    {
        using var phone = await api.CreateMemberClientAsync(name: _name);
        for (var days = 1; days <= 9; days++)
        {
            await OpenAsync(Now.AddDays(-days), Computer);
        }

        (await ReadAsync(phone)).Should().HaveCount(10);
        await OpenAsync(Now, new SignInDevice(DeviceSystem.Linux, Browser.Firefox));

        var kept = await ReadAsync(phone);
        kept.Should().HaveCount(10).And.Contain(session => session.System == DeviceSystem.Linux);
        kept[^1].LastUsedOn.Should().Be(Today.AddDays(-8));
    }

    private static Task<HttpResponseMessage> CloseAsync(HttpClient client, Guid session) =>
        client.DeleteAsync(new Uri($"/me/sessions/{session}", UriKind.Relative), Cancelled);

    private static Task<OwnSessionResponse[]> ReadAsync(HttpClient client) =>
        client.ReadAsync<OwnSessionResponse[]>("/me/sessions");

    private IQueryable<Session> Own(Infrastructure.Persistence.DecapsDbContext context)
    {
        Username.TryCreate(_name, out var name);
        return context.Sessions.Where(session =>
            context.Members.Any(member => member.Id == session.MemberId && member.Username == name));
    }

    private async Task<SessionToken> OpenAsync(DateTimeOffset at, SignInDevice device)
    {
        var token = SessionToken.Generate();
        await api.InDatabaseAsync(async context =>
        {
            Username.TryCreate(_name, out var name);
            var member = await context.Members.SingleAsync(candidate => candidate.Username == name, Cancelled);
            await new Infrastructure.Persistence.EfSessionStore(context)
                .AddAsync(Session.OpenAt(at, member.Id, token, device), Cancelled);
            return token;
        });
        return token;
    }
}
