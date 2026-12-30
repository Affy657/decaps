using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Notifications;
using Decaps.Domain.Notifications;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class MutedNotificationTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly Uri MutedPath = new("/me/notifications/muted", UriKind.Relative);

    private readonly TwoFriends _friends = new();
    private readonly FakeDevice _phone = new();

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await _friends.SignUpAsync(api, collectedByLucas: PostgresApiFixture.Blonde);
        await _phone.RegisterAsync(_friends.PhoneOfAdrien);
    }

    public ValueTask DisposeAsync()
    {
        _friends.Dispose();
        _phone.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Mutes_nothing_at_first() => (await ReadAsync(_friends.PhoneOfAdrien)).Should().BeEmpty();

    [Fact]
    public async Task Keeps_the_last_choice_of_each_member()
    {
        await MuteAsync("cheerReceived", "photoApproved", "photoApproved");
        (await ReadAsync(_friends.PhoneOfAdrien)).Should().Equal(NotificationKind.CheerReceived, NotificationKind.PhotoApproved);

        await MuteAsync("newFollower");

        (await ReadAsync(_friends.PhoneOfAdrien)).Should().Equal(NotificationKind.NewFollower);
        (await ReadAsync(_friends.PhoneOfLucas)).Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_the_phone_quiet_and_keeps_the_notification_in_the_app()
    {
        await MuteAsync("newFollower");

        await FollowAdrienAsync();

        _phone.ShownBy(api.Push).Should().BeEmpty();
        var received = await _friends.PhoneOfAdrien.ReadAsync<IReadOnlyList<NotificationResponse>>("/me/notifications");
        received.Should().ContainSingle().Which.Kind.Should().Be(NotificationKind.NewFollower);
    }

    [Fact]
    public async Task Rings_again_once_nothing_is_muted()
    {
        await MuteAsync("newFollower");
        await MuteAsync();

        await FollowAdrienAsync();

        _phone.ShownBy(api.Push).Should().ContainSingle();
    }

    [Fact]
    public async Task Leaves_with_the_member()
    {
        await MuteAsync("newFollower");
        var before = await CountAsync();

        using var deleted = await _friends.PhoneOfAdrien.DeleteAsync(new Uri("/me", UriKind.Relative), Cancelled);
        deleted.EnsureSuccessStatusCode();

        (await CountAsync()).Should().Be(before - 1);
    }

    [Theory]
    [InlineData("""{"kinds":["advertising"]}""")]
    [InlineData("""{"kinds":null}""")]
    [InlineData("{}")]
    public async Task Refuses_what_is_not_a_kind(string body)
    {
        using var content = new StringContent(body, encoding: null, "application/json");

        using var answer = await _friends.PhoneOfAdrien.PutAsync(MutedPath, content, Cancelled);

        answer.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    private async Task FollowAdrienAsync()
    {
        using var followed = await _friends.PhoneOfLucas.PutAsync(
            new Uri($"/me/following/{_friends.Adrien}", UriKind.Relative),
            content: null,
            Cancelled);
        followed.EnsureSuccessStatusCode();
    }

    private async Task MuteAsync(params string[] kinds)
    {
        using var muted = await _friends.PhoneOfAdrien.PutAsJsonAsync(MutedPath, new { kinds }, Cancelled);
        muted.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private static async Task<IReadOnlyCollection<NotificationKind>> ReadAsync(HttpClient member) =>
        (await member.ReadAsync<MutedNotificationsResponse>("/me/notifications/muted")).Kinds;

    private Task<int> CountAsync() => api.InDatabaseAsync(context => context.MutedNotifications.CountAsync(Cancelled));
}
