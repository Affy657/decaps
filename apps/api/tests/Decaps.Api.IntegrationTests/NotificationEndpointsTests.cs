using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class NotificationEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly DateTimeOffset Now = TimeProvider.System.GetUtcNow();

    private readonly TwoFriends _friends = new();

    private string Adrien => _friends.Adrien;

    private string Lucas => _friends.Lucas;

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await _friends.SignUpAsync(api, collectedByLucas: PostgresApiFixture.Blonde);
        await api.FollowAsync(Lucas, Adrien);
    }

    public ValueTask DisposeAsync()
    {
        _friends.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Keeps_a_beer_received_without_any_phone()
    {
        using var sent = await _friends.PhoneOfLucas.PostAsJsonAsync(
            new Uri($"/me/collection/{PostgresApiFixture.Blonde.Value}/recipients", UriKind.Relative),
            new { recipients = new[] { Adrien }, word = "loved" },
            Cancelled);
        sent.EnsureSuccessStatusCode();

        var received = (await ReadAsync()).Should().ContainSingle().Subject;

        received.Should().BeEquivalentTo(new
        {
            Kind = NotificationKind.BeerReceived,
            Sender = new NotificationSenderResponse(Lucas, BadgeColor.Amber, Tier: null, Photo: null),
            Beer = new
            {
                Id = PostgresApiFixture.Blonde.Value,
                Name = "La Factice Blonde",
                Color = BeerColor.Blonde,
                Format = BeerFormat.Can50,
            },
            IsNew = true,
        });
    }

    [Fact]
    public async Task Shows_the_latest_first_and_who_it_comes_from()
    {
        await ReceiveAsync(Approved(), Now.AddHours(-2));
        await ReceiveAsync(await FollowedByLucasAsync(), Now.AddHours(-1));

        var received = await ReadAsync();

        received.Select(shown => (shown.Kind, shown.Sender?.Username, shown.Beer?.Id)).Should().Equal(
            (NotificationKind.NewFollower, Lucas, null),
            (NotificationKind.AdditionApproved, null, PostgresApiFixture.Blonde.Value));
    }

    [Fact]
    public async Task Counts_the_new_ones_until_they_are_seen()
    {
        await ReceiveAsync(Approved(), Now.AddHours(-2));
        await ReceiveAsync(Approved(), Now.AddHours(-1));
        (await CountNewAsync(_friends.PhoneOfAdrien)).Should().Be(2);

        var oldest = (await ReadAsync())[^1];
        await SeeAsync(_friends.PhoneOfLucas, Now);
        await SeeAsync(_friends.PhoneOfAdrien, oldest.ReceivedAt);

        (await CountNewAsync(_friends.PhoneOfAdrien)).Should().Be(1);
        (await ReadAsync()).Select(shown => shown.IsNew).Should().Equal(true, false);
    }

    [Fact]
    public async Task Hides_what_comes_from_a_blocked_or_suspended_member()
    {
        await ReceiveAsync(await CheeredByLucasAsync(), Now);
        using var blocked = await _friends.PhoneOfLucas.PutAsync(new Uri($"/me/blocked-members/{Adrien}", UriKind.Relative), content: null, Cancelled);
        blocked.EnsureSuccessStatusCode();
        await ShouldBeEmptyAsync();

        using var unblocked = await _friends.PhoneOfLucas.DeleteAsync(new Uri($"/me/blocked-members/{Adrien}", UriKind.Relative), Cancelled);
        unblocked.EnsureSuccessStatusCode();
        (await ReadAsync()).Should().ContainSingle();

        await api.SuspendAsync(Lucas);
        await ShouldBeEmptyAsync();
    }

    [Fact]
    public async Task Hides_a_follower_who_left()
    {
        await ReceiveAsync(await FollowedByLucasAsync(), Now);

        using var left = await _friends.PhoneOfLucas.DeleteAsync(new Uri($"/me/following/{Adrien}", UriKind.Relative), Cancelled);
        left.EnsureSuccessStatusCode();

        await ShouldBeEmptyAsync();
    }

    [Fact]
    public async Task Hides_the_beers_of_a_member_whom_the_reader_no_longer_follows()
    {
        var lucas = await SenderAsync(Lucas);
        await ReceiveAsync(new Notification.BeerReceived(lucas, PostgresApiFixture.Blonde, CheckedName: null), Now);

        using var left = await _friends.PhoneOfAdrien.DeleteAsync(new Uri($"/me/following/{Lucas}", UriKind.Relative), Cancelled);
        left.EnsureSuccessStatusCode();

        await ShouldBeEmptyAsync();
    }

    [Fact]
    public async Task Hides_the_name_of_a_beer_that_nobody_checked()
    {
        var beer = await api.AddBeerAsync();
        await api.AddNewBeerToCheckAsync(beer);
        var lucas = await SenderAsync(Lucas);
        await ReceiveAsync(new Notification.BeerReceived(lucas, beer, CheckedName: null), Now);

        (await ReadAsync()).Should().ContainSingle().Which.Beer
            .Should().BeEquivalentTo(new { Id = beer.Value, Name = (string?)null });
    }

    [Fact]
    public async Task Follows_a_beer_that_is_merged_and_leaves_with_a_beer_that_is_deleted()
    {
        using var admin = await api.CreateAdminClientAsync();
        var (kept, duplicate) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await ReceiveAsync(new Notification.AdditionApproved(duplicate, "Postiche"), Now);

        await admin.MergeAsync(kept, duplicate);
        (await ReadAsync()).Should().ContainSingle().Which.Beer!.Id.Should().Be(kept.Value);

        using var deleted = await admin.DeleteAsync(new Uri($"/admin/beers/{kept.Value}", UriKind.Relative), Cancelled);
        deleted.EnsureSuccessStatusCode();
        await ShouldBeEmptyAsync();
    }

    [Fact]
    public async Task Leaves_with_the_member_who_caused_it()
    {
        await ReceiveAsync(await CheeredByLucasAsync(), Now);
        await ReceiveAsync(Approved(), Now);

        using var deleted = await _friends.PhoneOfLucas.DeleteAsync(new Uri("/me", UriKind.Relative), Cancelled);
        deleted.EnsureSuccessStatusCode();

        (await ReadAsync()).Should().ContainSingle().Which.Kind.Should().Be(NotificationKind.AdditionApproved);
    }

    [Fact]
    public async Task Keeps_the_others_when_a_recipient_has_just_left()
    {
        var (gone, adrien) = (new MemberId(Guid.CreateVersion7()), (await SenderAsync(Adrien)).Id);

        await api.InDatabaseAsync(async context =>
        {
            await new EfReceivedNotificationStore(context).KeepAsync(
                [ReceivedNotification.Of(Approved(), gone, Now), ReceivedNotification.Of(Approved(), adrien, Now)],
                Cancelled);
            return context.ChangeTracker.HasChanges();
        });

        (await ReadAsync()).Should().ContainSingle();
    }

    [Fact]
    public async Task Stops_at_the_hundred_latest()
    {
        var recipient = (await SenderAsync(Adrien)).Id;
        await KeepAsync([.. Enumerable.Range(0, 101).Select(hours =>
            ReceivedNotification.Of(Approved(), recipient, Now.AddHours(-hours)))]);

        (await ReadAsync()).Should().HaveCount(100);
        (await CountNewAsync(_friends.PhoneOfAdrien)).Should().Be(100);
    }

    private static Notification.AdditionApproved Approved() => new(PostgresApiFixture.Blonde, "La Factice Blonde");

    [Fact]
    public async Task Sums_up_what_is_new_with_the_experience_it_gave()
    {
        await ReceiveAsync(Approved(), Now.AddHours(-3));
        await SeeAsync(_friends.PhoneOfAdrien, Now.AddHours(-2));
        await ReceiveAsync(new Notification.ChangeApproved(PostgresApiFixture.Blonde, "La Factice Blonde", EarnedFacts: 3), Now.AddHours(-1));
        await ReceiveAsync(await FollowedByLucasAsync(), Now);

        var recap = await ReadRecapAsync();

        recap.Notifications.Select(received => (received.Kind, received.EarnedExperience)).Should().Equal(
            (NotificationKind.NewFollower, 0),
            (NotificationKind.ChangeApproved, 15));
        recap.EarnedExperience.Should().Be(15);
    }

    [Fact]
    public async Task Tells_the_level_before_and_after_what_is_new()
    {
        await api.CollectAsync(Adrien, [PostgresApiFixture.Blonde]);
        await ReceiveAsync(Approved(), Now);

        var recap = await ReadRecapAsync();

        recap.Progress.Experience.Should().BeGreaterThan(5);
        recap.ProgressBefore.Experience.Should().Be(recap.Progress.Experience - 5);
    }

    [Fact]
    public async Task Has_nothing_to_sum_up_once_all_is_seen()
    {
        await ReceiveAsync(Approved(), Now.AddMinutes(-1));
        await SeeAsync(_friends.PhoneOfAdrien, Now);

        var recap = await ReadRecapAsync();

        recap.Notifications.Should().BeEmpty();
        recap.ProgressBefore.Should().Be(recap.Progress);
    }

    private Task<RecapResponse> ReadRecapAsync() =>
        _friends.PhoneOfAdrien.ReadAsync<RecapResponse>("/me/recap");

    private async Task<Notification> FollowedByLucasAsync() =>
        new Notification.NewFollower(await SenderAsync(Lucas));

    private async Task<Notification> CheeredByLucasAsync() =>
        new Notification.CheerReceived(await SenderAsync(Lucas), PostgresApiFixture.Blonde, "La Factice Blonde");

    private Task<NotificationSender> SenderAsync(string name) => api.InDatabaseAsync(async context =>
    {
        Username.TryCreate(name, out var username);
        return NotificationSender.Of(await context.Members.SingleAsync(member => member.Username == username, Cancelled));
    });

    private async Task ReceiveAsync(Notification notification, DateTimeOffset at) =>
        await KeepAsync([ReceivedNotification.Of(notification, (await SenderAsync(Adrien)).Id, at)]);

    private Task<int> KeepAsync(IReadOnlyCollection<ReceivedNotification> received) => api.InDatabaseAsync(context =>
    {
        context.AddRange(received);
        return context.SaveChangesAsync(Cancelled);
    });

    private Task<IReadOnlyList<NotificationResponse>> ReadAsync() =>
        _friends.PhoneOfAdrien.ReadAsync<IReadOnlyList<NotificationResponse>>("/me/notifications");

    private static async Task<int> CountNewAsync(HttpClient reader) =>
        (await reader.ReadAsync<NewNotificationsResponse>("/me/notifications/new")).Count;

    private async Task ShouldBeEmptyAsync()
    {
        (await ReadAsync()).Should().BeEmpty();
        (await CountNewAsync(_friends.PhoneOfAdrien)).Should().Be(0);
    }

    private static async Task SeeAsync(HttpClient reader, DateTimeOffset until)
    {
        using var seen = await reader.PutAsJsonAsync(
            new Uri("/me/notifications/seen", UriKind.Relative),
            new { until },
            Cancelled);
        seen.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
