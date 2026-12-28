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
        var sender = new BrokenSender();
        var member = await database.JoinAsync();
        var send = () => SendAsync(member, sender, TimeProvider.System);

        await send.Should().NotThrowAsync();
        sender.IsCalled.Should().BeTrue();
    }

    [Fact]
    public async Task Stops_waiting_for_an_email_that_takes_too_long()
    {
        var time = new HurriedTime();
        var member = await database.JoinAsync();

        await SendAsync(member, new EndlessSender(time), time);

        time.Delay.Should().Be(TimeSpan.FromSeconds(5));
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
        public bool IsCalled { get; private set; }

        public Task<bool> TrySendAsync(
            EmailAddress email,
            SignInDevice device,
            MemberLanguage language,
            CancellationToken cancellationToken)
        {
            IsCalled = true;
            throw new InvalidOperationException();
        }
    }

    private sealed class EndlessSender(HurriedTime time) : ISignInAlertSender
    {
        public async Task<bool> TrySendAsync(
            EmailAddress email,
            SignInDevice device,
            MemberLanguage language,
            CancellationToken cancellationToken)
        {
            time.Elapse();
            await Task.Delay(Timeout.Infinite, cancellationToken);
            return true;
        }
    }

    private sealed class HurriedTime : TimeProvider
    {
        private Action? _elapse;

        public TimeSpan Delay { get; private set; }

        public void Elapse() => _elapse?.Invoke();

        public override ITimer CreateTimer(TimerCallback callback, object? state, TimeSpan dueTime, TimeSpan period)
        {
            Delay = dueTime;
            _elapse = () => callback(state);
            return System.CreateTimer(callback, state, Timeout.InfiniteTimeSpan, period);
        }
    }
}
