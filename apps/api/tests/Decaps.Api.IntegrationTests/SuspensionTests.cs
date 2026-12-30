using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Additions;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Api.Members;
using Decaps.Api.Reviews;
using Decaps.Api.Strikes;
using Decaps.Application.Maintenance;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class SuspensionTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private HttpClient _admin = new();
    private HttpClient _lucas = new();
    private HttpClient _manon = new();
    private string _username = string.Empty;

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        _admin = await api.CreateAdminClientAsync();
        _lucas = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
        _manon = await api.CreateMemberClientAsync();
        _username = (await ReadAsync<ProfileResponse>(_lucas, "/me")).Username;
    }

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        _lucas.Dispose();
        _manon.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Suspends_the_account_at_the_third_strike_until_one_is_taken_back()
    {
        await StrikeAsync();
        await StrikeAsync();
        (await ReadAdditionsAsync()).NextStrike.Should().Be(StrikeEffect.AccountSuspended);
        (await StatusOfAsync(_lucas, "/me/collection")).Should().Be(HttpStatusCode.OK);

        var third = await StrikeAsync();

        await ExpectSuspendedAsync();
        var received = await ReadAsync<IReadOnlyList<OwnStrikeResponse>>(_lucas, "/me/strikes");
        received.Select(strike => strike.Suspends).Should().Equal(false, false, true);
        received[^1].AdditionsBlockedUntil.Should().BeNull();

        await TakeBackAsync(third);

        (await StatusOfAsync(_lucas, "/me/collection")).Should().Be(HttpStatusCode.OK);
        (await ReadAsync<ProfileResponse>(_lucas, "/me")).DeletionAt.Should().BeNull();
        (await ReadAdditionsAsync()).DeletionAt.Should().BeNull();
    }

    [Fact]
    public async Task Suspends_the_account_at_once_for_a_serious_case()
    {
        await StrikeAsync(isSerious: true);

        await ExpectSuspendedAsync();
        var suspended = (await ReadAsync<ReviewsResponse>(_admin, "/admin/reviews")).SuspendedMembers
            .Should().ContainSingle(member => member.Username == _username).Subject;
        suspended.DeletionAt.Should().BeCloseTo(InThirtyDays, TimeSpan.FromMinutes(1));
    }

    [Fact]
    public async Task Hides_a_suspended_member_from_everyone()
    {
        await FollowAsync(_manon, _username);
        await FollowAsync(_lucas, (await ReadAsync<ProfileResponse>(_manon, "/me")).Username);
        (await SeenByManonAsync()).Should().AllSatisfy(seen => seen.Should().Contain(_username));

        var strike = await StrikeAsync(isSerious: true);

        (await SeenByManonAsync()).Should().AllSatisfy(seen => seen.Should().NotContain(_username));
        string[] pages =
        [
            $"/members/{_username}",
            $"/members/{_username}/collection",
            $"/members/{_username}/extras",
            $"/profiles/{_username}",
        ];
        foreach (var page in pages)
        {
            (await StatusOfAsync(_manon, page)).Should().Be(HttpStatusCode.NotFound, page);
        }

        await TakeBackAsync(strike);

        (await SeenByManonAsync()).Should().AllSatisfy(seen => seen.Should().Contain(_username));
    }

    [Fact]
    public async Task Sends_no_notification_to_a_suspended_member()
    {
        using var device = new FakeDevice();
        await device.RegisterAsync(_lucas);
        await StrikeAsync(isSerious: true);

        var reached = await api.InDatabaseAsync(async context =>
        {
            Username.TryCreate(_username, out var name);
            var member = await context.Members.SingleAsync(candidate => candidate.Username == name, Cancelled);
            return await new EfDeviceStore(context)
                .ReadAsync(member.Id, TimeProvider.System.GetUtcNow(), Cancelled);
        });

        reached.Should().BeEmpty();
    }

    [Fact]
    public async Task Deletes_the_account_after_thirty_days_and_keeps_the_address_out_for_a_year()
    {
        var email = await JoinByEmailAsync();
        await StrikeAsync(isSerious: true);

        await MoveSuspensionAsync(TimeProvider.System.GetUtcNow().AddDays(-30).AddMinutes(1));
        await EraseAsync();
        (await StatusOfAsync(_lucas, "/me")).Should().Be(HttpStatusCode.OK);

        await MoveSuspensionAsync(TimeProvider.System.GetUtcNow().AddDays(-30));
        await EraseAsync();
        (await StatusOfAsync(_lucas, "/me")).Should().Be(HttpStatusCode.Unauthorized);

        (await SignInAsync(email)).Should().Be((HttpStatusCode.Forbidden, ErrorCode.AddressExcluded));
        await api.InDatabaseAsync(context => context.Exclusions.ExecuteUpdateAsync(
            change => change.SetProperty(exclusion => exclusion.EndsAt, TimeProvider.System.GetUtcNow()),
            Cancelled));
        await EraseAsync();

        (await api.InDatabaseAsync(context => context.Exclusions.AnyAsync(Cancelled))).Should().BeFalse();
        (await SignInAsync(email)).Status.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Keeps_the_address_out_when_a_suspended_member_deletes_the_account()
    {
        var email = await JoinByEmailAsync();
        await StrikeAsync(isSerious: true);

        using var deleted = await _lucas.DeleteAsync(new Uri("/me", UriKind.Relative), Cancelled);

        deleted.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await SignInAsync(email)).Should().Be((HttpStatusCode.Forbidden, ErrorCode.AddressExcluded));
    }

    [Fact]
    public async Task Refuses_another_account_of_the_same_mailbox_from_the_suspension_to_the_end_of_the_exclusion()
    {
        var mailbox = $"lucas{Guid.CreateVersion7():N}";
        await JoinByEmailAsync($"lu.cas.{mailbox[5..]}@gmail.com");
        (await SignInAsync($"{mailbox}+free@gmail.com")).Status.Should().Be(HttpStatusCode.OK);
        await StrikeAsync(isSerious: true);

        (await SignInAsync($"{mailbox}+suspended@gmail.com")).Should()
            .Be((HttpStatusCode.Forbidden, ErrorCode.AddressExcluded));
        using var deleted = await _lucas.DeleteAsync(new Uri("/me", UriKind.Relative), Cancelled);
        deleted.EnsureSuccessStatusCode();

        (await SignInAsync($"{mailbox}@googlemail.com")).Should()
            .Be((HttpStatusCode.Forbidden, ErrorCode.AddressExcluded));
        (await SignInAsync($"{mailbox}@example.com")).Status.Should().Be(HttpStatusCode.OK);
    }

    private static DateTimeOffset InThirtyDays => TimeProvider.System.GetUtcNow().AddDays(30);

    private async Task ExpectSuspendedAsync()
    {
        using var refused = await _lucas.GetAsync(new Uri("/me/collection", UriKind.Relative), Cancelled);
        refused.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await CodeOfAsync(refused)).Should().Be(ErrorCode.AccountSuspended);
        (await ReadAsync<ProfileResponse>(_lucas, "/me")).DeletionAt
            .Should().BeCloseTo(InThirtyDays, TimeSpan.FromMinutes(1));
        (await ReadAdditionsAsync()).DeletionAt.Should().BeCloseTo(InThirtyDays, TimeSpan.FromMinutes(1));
    }

    private async Task<string> JoinByEmailAsync(string? address = null)
    {
        var email = address ?? $"{Guid.CreateVersion7():N}@example.com";
        _username = $"L{Guid.CreateVersion7():N}"[..12];
        _lucas.Dispose();
        _lucas = api.CreateClient();
        using var opened = await OpenSessionAsync(_lucas, email);
        opened.EnsureSuccessStatusCode();
        KeepSessionOf(opened);
        using var created = await _lucas.PostAsJsonAsync(
            new Uri("/me", UriKind.Relative),
            new { username = _username, badgeColor = "green", language = "french", adultConfirmed = true },
            Cancelled);
        created.EnsureSuccessStatusCode();
        KeepSessionOf(created);
        return email;
    }

    private void KeepSessionOf(HttpResponseMessage response)
    {
        var cookie = response.Headers.GetValues("Set-Cookie").Last().Split(';')[0];
        _lucas.DefaultRequestHeaders.Remove("Cookie");
        _lucas.DefaultRequestHeaders.Add("Cookie", cookie);
    }

    private async Task<(HttpStatusCode Status, ErrorCode? Code)> SignInAsync(string email)
    {
        await api.InDatabaseAsync(context => context.LoginCodes.ExecuteDeleteAsync(Cancelled));
        using var client = api.CreateClient();
        using var response = await OpenSessionAsync(client, email);
        return (response.StatusCode, response.IsSuccessStatusCode ? null : await CodeOfAsync(response));
    }

    private async Task<HttpResponseMessage> OpenSessionAsync(HttpClient client, string email)
    {
        using var sent = await client.PostAsJsonAsync(
            new Uri("/auth/codes", UriKind.Relative),
            new { email, language = "french", invitation = PostgresApiFixture.Invitation },
            Cancelled);
        sent.EnsureSuccessStatusCode();
        return await client.PostAsJsonAsync(
            new Uri("/auth/sessions", UriKind.Relative),
            new { email, code = api.Codes.For(email) },
            Cancelled);
    }

    private static async Task<ErrorCode?> CodeOfAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>(Cancelled))
            .GetProperty("code").Deserialize<ErrorCode>(ApiJson.Options);

    private async Task<IReadOnlyList<string>> SeenByManonAsync()
    {
        string[] pages =
        [
            $"/members?username={_username}",
            "/me/following",
            "/me/followers",
            "/me/leaderboard",
            "/me/leaderboard/world",
            "/me/feed",
            $"/api/beers/{PostgresApiFixture.Blonde.Value}",
        ];
        var seen = new List<string>();
        foreach (var page in pages)
        {
            seen.Add($"{page}: {await _manon.GetStringAsync(new Uri(page, UriKind.Relative), Cancelled)}"
                .Replace($"username={_username}", string.Empty, StringComparison.Ordinal));
        }

        return seen;
    }

    private static async Task FollowAsync(HttpClient follower, string followed)
    {
        using var answer = await follower.PutAsync(
            new Uri($"/me/following/{followed}", UriKind.Relative),
            content: null,
            Cancelled);
        answer.EnsureSuccessStatusCode();
    }

    private async Task<Guid> StrikeAsync(bool isSerious = false)
    {
        var strike = Guid.CreateVersion7();
        using var given = await _admin.PutAsJsonAsync(
            new Uri($"/admin/members/{_username}/strikes/{strike}", UriKind.Relative),
            new { reason = "offensiveContent", isSerious },
            Cancelled);
        given.EnsureSuccessStatusCode();
        return strike;
    }

    private async Task TakeBackAsync(Guid strike)
    {
        using var taken = await _admin.DeleteAsync(
            new Uri($"/admin/members/{_username}/strikes/{strike}", UriKind.Relative),
            Cancelled);
        taken.EnsureSuccessStatusCode();
    }

    private Task<MemberAdditionsResponse> ReadAdditionsAsync() =>
        ReadAsync<MemberAdditionsResponse>(_admin, $"/admin/members/{_username}/additions");

    private static async Task<HttpStatusCode> StatusOfAsync(HttpClient client, string path)
    {
        using var response = await client.GetAsync(new Uri(path, UriKind.Relative), Cancelled);
        return response.StatusCode;
    }

    private static async Task<TAnswer> ReadAsync<TAnswer>(HttpClient client, string path) =>
        await client.GetFromJsonAsync<TAnswer>(new Uri(path, UriKind.Relative), ApiJson.Options, Cancelled)
        ?? throw new InvalidOperationException($"{path} is empty.");

    private Task<int> MoveSuspensionAsync(DateTimeOffset at)
    {
        Username.TryCreate(_username, out var name);
        return api.InDatabaseAsync(context => context.Members
            .Where(member => member.Username == name)
            .ExecuteUpdateAsync(change => change.SetProperty(member => member.SuspendedAt, at), Cancelled));
    }

    private async Task EraseAsync()
    {
        using var scope = api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<EraseExpired>().ExecuteAsync(Cancelled);
    }
}
