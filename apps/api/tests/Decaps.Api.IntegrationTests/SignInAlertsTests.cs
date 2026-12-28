using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Members;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;

namespace Decaps.Api.IntegrationTests;

public sealed class SignInAlertsTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string Email = "prenom@exemple.fr";
    private static readonly DateTimeOffset Now = new(2026, 12, 28, 20, 0, 0, TimeSpan.Zero);
    private readonly SentAlerts _sent = new();

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() =>
        await database.InDatabaseAsync(context => context.SignInAlerts.ExecuteDeleteAsync(Cancelled));

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    [Fact]
    public async Task Sends_ten_emails_a_day_when_more_devices_arrive_at_once()
    {
        var members = new List<MemberId>();
        for (var member = 0; member < 16; member++)
        {
            members.Add(await database.JoinAsync());
        }

        await Task.WhenAll(members.Select(member => SendAsync(member, _sent, TimeProvider.System)));

        _sent.For(Email).Should().HaveCount(10);
    }

    [Fact]
    public async Task Still_counts_the_emails_of_a_member_who_left()
    {
        for (var round = 0; round < 4; round++)
        {
            var member = await database.JoinAsync();
            for (var device = 0; device < 3; device++)
            {
                await SendAsync(member, _sent, TimeProvider.System);
            }

            await database.InDatabaseAsync(async context =>
            {
                await new EfMemberStore(context, TimeProvider.System).RemoveAsync(member, Cancelled);
                return true;
            });
        }

        _sent.For(Email).Should().HaveCount(10);
    }

    [Fact]
    public async Task Never_stops_a_sign_in_when_the_email_fails()
    {
        var send = async () => await SendAsync(await database.JoinAsync(), new BrokenSender(), TimeProvider.System);

        await send.Should().NotThrowAsync();
    }

    [Fact]
    public async Task Stops_waiting_for_an_email_that_takes_too_long()
    {
        var delays = new List<TimeSpan>();
        var member = await database.JoinAsync();

        await SendAsync(member, new EndlessSender(), new HurriedTime(delays));

        delays.Should().Equal(TimeSpan.FromSeconds(5));
    }

    private Task<bool> SendAsync(MemberId member, ISignInAlertSender sender, TimeProvider time) =>
        database.InDatabaseAsync(async context =>
        {
            EmailAddress.TryCreate(Email, out var email);
            var alerts = new SignInAlerts(
                new EfSignInAlertStore(context),
                sender,
                time,
                NullLogger<SignInAlerts>.Instance);
            await alerts.SendAsync(SignInAlert.Send(member, Now), email, device: default, MemberLanguage.French);
            return true;
        });

    private sealed class BrokenSender : ISignInAlertSender
    {
        public Task<bool> TrySendAsync(
            EmailAddress email,
            SignInDevice device,
            MemberLanguage language,
            CancellationToken cancellationToken) => throw new InvalidOperationException();
    }

    private sealed class EndlessSender : ISignInAlertSender
    {
        public async Task<bool> TrySendAsync(
            EmailAddress email,
            SignInDevice device,
            MemberLanguage language,
            CancellationToken cancellationToken)
        {
            await Task.Delay(Timeout.Infinite, cancellationToken);
            return true;
        }
    }

    private sealed class HurriedTime(List<TimeSpan> delays) : TimeProvider
    {
        public override ITimer CreateTimer(TimerCallback callback, object? state, TimeSpan dueTime, TimeSpan period)
        {
            delays.Add(dueTime);
            return System.CreateTimer(callback, state, TimeSpan.FromMilliseconds(300), period);
        }
    }
}
