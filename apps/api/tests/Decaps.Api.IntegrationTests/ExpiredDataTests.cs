using AwesomeAssertions;
using Decaps.Application.Maintenance;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class ExpiredDataTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly DateTimeOffset Now = TimeProvider.System.GetUtcNow();
    private static readonly DateTimeOffset Yesterday = Now.AddDays(-1);

    private static readonly EmailHash Email = new("adrien");

    private Member _adrien = Join();

    public async ValueTask InitializeAsync()
    {
        await database.InDatabaseAsync(context => context.Members.ExecuteDeleteAsync(TestContext.Current.CancellationToken));
        _adrien = Join();
        await AddAsync(_adrien);
    }

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    [Fact]
    public async Task Erases_the_sessions_that_expired()
    {
        var open = Session.Open(_adrien.Id, SessionToken.Generate(), Now.AddDays(1));
        await AddAsync(Session.Open(_adrien.Id, SessionToken.Generate(), Now), open);

        await EraseAsync();

        var left = await database.InDatabaseAsync(context => context.Sessions.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.TokenHash.Should().Be(open.TokenHash);
    }

    [Fact]
    public async Task Erases_the_sign_ups_that_expired()
    {
        var started = SignUp.Start(Email, SessionToken.Generate(), Now.AddDays(1));
        await AddAsync(SignUp.Start(Email, SessionToken.Generate(), Now), started);

        await EraseAsync();

        var left = await database.InDatabaseAsync(context => context.SignUps.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.TokenHash.Should().Be(started.TokenHash);
    }

    [Fact]
    public async Task Erases_the_returns_from_google_that_expired()
    {
        var screen = ScreenHash.Of("screen");
        var waiting = GoogleReturn.ReceiveAt(Now.AddDays(1), Email, screen, ReturnCode.Generate());
        await AddAsync(GoogleReturn.ReceiveAt(Yesterday, Email, screen, ReturnCode.Generate()), waiting);

        await EraseAsync();

        var left = await database.InDatabaseAsync(context => context.GoogleReturns.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.CodeHash.Should().Be(waiting.CodeHash);
    }

    [Fact]
    public async Task Leaves_the_sign_in_alerts_that_still_count_in_the_limit_of_the_day()
    {
        await AddAsync(
            SignInAlert.Send(_adrien.Id, Yesterday),
            SignInAlert.Send(_adrien.Id, Yesterday.AddHours(1)));

        await EraseAsync();

        var left = await database.InDatabaseAsync(context => context.SignInAlerts.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.SentAt.Should().BeAfter(Yesterday.AddMinutes(59));
    }

    [Fact]
    public async Task Leaves_the_sent_notifications_that_still_keep_the_same_one_from_leaving_again()
    {
        var lucas = Join("Lucas", new EmailHash("lucas"));
        await AddAsync(lucas);
        await AddAsync(
            SentNotification.OfFollow(_adrien.Id, lucas.Id, Yesterday),
            SentNotification.OfFollow(lucas.Id, _adrien.Id, Yesterday.AddHours(1)));

        await EraseAsync();

        var left = await database.InDatabaseAsync(
            context => context.SentNotifications.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.SenderId.Should().Be(lucas.Id);
    }

    [Fact]
    public async Task Leaves_the_notifications_received_in_the_last_thirty_days()
    {
        var beer = new Notification.AdditionApproved(PostgresApiFixture.Blonde, "La Factice Blonde");
        var longAgo = Yesterday.AddDays(1) - ReceivedNotification.Memory;
        var kept = ReceivedNotification.Of(beer, _adrien.Id, longAgo.AddHours(1));
        await AddAsync(ReceivedNotification.Of(beer, _adrien.Id, longAgo), kept);

        await EraseAsync();

        var left = await database.InDatabaseAsync(
            context => context.ReceivedNotifications.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.Id.Should().Be(kept.Id);
    }

    [Fact]
    public async Task Leaves_the_login_codes_that_still_count_in_the_limit_of_the_day()
    {
        var counted = LoginCode.Send(Email, "counted", Yesterday.AddHours(1), isEmailed: true);
        await AddAsync(LoginCode.Send(Email, "forgotten", Yesterday, isEmailed: true), counted);

        await EraseAsync();

        var left = await database.InDatabaseAsync(context => context.LoginCodes.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.Id.Should().Be(counted.Id);
    }

    [Fact]
    public async Task Erases_a_beer_removed_long_enough_ago()
    {
        var collected = Collect();
        collected.Remove(Yesterday);
        await AddAsync(collected);

        await EraseAsync();

        (await StoredAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_a_beer_that_can_still_come_back_with_everything()
    {
        var collected = Collect();
        collected.Remove(Now);
        await AddAsync(collected);

        await EraseAsync();

        var stored = (await StoredAsync()).Should().ContainSingle().Subject;
        stored.Restore();
        stored.Formats.Should().HaveCount(2);
    }

    [Fact]
    public async Task Erases_a_removed_format_and_leaves_the_others()
    {
        var collected = Collect();
        collected.RemoveFormat(BeerFormat.Can33, Yesterday);
        await AddAsync(collected);

        await EraseAsync();

        var stored = (await StoredAsync()).Should().ContainSingle().Subject;
        stored.Formats.Select(format => format.Format).Should().Equal(BeerFormat.Can50);
        stored.RestoreFormat(BeerFormat.Can33).Should().BeFalse();
    }

    [Fact]
    public async Task Erases_the_cheers_of_a_beer_that_left_the_collection_or_came_back_with_another_scan()
    {
        var friend = Join("Lucas", new EmailHash("lucas"));
        await AddAsync(friend);
        var collected = Collect();
        Cheer.TryRaise(friend.Id, _adrien.Id, collected.ScanId, Yesterday, out var kept);
        Cheer.TryRaise(friend.Id, _adrien.Id, new ScanId(Guid.CreateVersion7()), Yesterday, out var forgotten);
        await AddAsync(collected, kept!, forgotten!);

        await EraseAsync();

        var left = await database.InDatabaseAsync(context => context.Cheers.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.ScanId.Should().Be(collected.ScanId);
    }

    private static Member Join(string name = "Adrien", EmailHash? email = null)
    {
        Username.TryCreate(name, out var username);
        return Member.Join(username, email ?? Email, BadgeColor.Amber, MemberLanguage.French, Yesterday);
    }

    [Fact]
    public async Task Erases_the_accesses_of_the_assistant_after_thirty_days()
    {
        var recent = Join("Recent", new EmailHash("recent"));
        CodeChallenge.TryCreate(SampleAssistant.Challenge, out var challenge);
        AssistantAccess AccessOf(Member member, DateTimeOffset at) =>
            AssistantAccess.Approve(member.Id, SampleAssistant.Client, challenge, AssistantSecret.Generate(), at);
        await AddAsync(recent, AccessOf(_adrien, Now.AddDays(-30)), AccessOf(recent, Now.AddDays(-29)));

        await EraseAsync();

        var left = await database.InDatabaseAsync(context =>
            context.AssistantAccesses.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.MemberId.Should().Be(recent.Id);
    }

    private static BeerScan ScanOf(BeerFormat format)
    {
        Gtin.TryCreate(PostgresApiFixture.CanCode, out var code);
        return new BeerScan(new ScanId(Guid.CreateVersion7()), code, format, Yesterday);
    }

    private CollectedBeer Collect()
    {
        var collected = CollectedBeer.Uncap(_adrien.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can33));
        collected.Add(ScanOf(BeerFormat.Can50));
        return collected;
    }

    private async Task EraseAsync()
    {
        using var scope = database.CreateScope();
        await scope.ServiceProvider.GetRequiredService<EraseExpired>().ExecuteAsync(TestContext.Current.CancellationToken);
    }

    private Task<List<CollectedBeer>> StoredAsync() =>
        database.InDatabaseAsync(context => context.CollectedBeers.ToListAsync(TestContext.Current.CancellationToken));

    private Task<int> AddAsync(params object[] entities) => database.InDatabaseAsync(context =>
    {
        context.AddRange(entities);
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });
}
