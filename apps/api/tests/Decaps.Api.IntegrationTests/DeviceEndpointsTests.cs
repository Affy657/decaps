using System.Buffers.Text;
using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class DeviceEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly Uri DevicePath = new("/me/device", UriKind.Relative);

    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];
    private readonly FakeDevice _phone = new();

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();

    private string Adrien => $"Adrien{_suffix}";

    private string Lucas => $"Éluc{_suffix}";

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: Adrien);
        _lucas = await api.CreateMemberClientAsync(name: Lucas);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        _phone.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Tells_a_member_who_follows_them()
    {
        await _phone.RegisterAsync(_adrien);

        await FollowAsync(_lucas, Adrien);

        var push = api.Push.ReceivedAt(_phone.Address).Should().ContainSingle().Subject;
        push.TimeToLive.Should().Be("86400");
        push.Encoding.Should().Be("aes128gcm");
        var message = _phone.Open(push);
        message.GetProperty("web_push").GetInt32().Should().Be(8030);
        var shown = message.GetProperty("notification");
        shown.GetProperty("title").GetString().Should().Be($"{Lucas} te suit");
        shown.GetProperty("lang").GetString().Should().Be("fr");
        shown.GetProperty("tag").GetString().Should().Be($"follower-{Lucas}");
        shown.GetProperty("navigate").GetString()
            .Should().Be($"http://localhost:5183/app/members/{Uri.EscapeDataString(Lucas)}");
    }

    [Theory]
    [InlineData(MemberLanguage.French, "{0} a trinqué à ta découverte : La Factice Blonde")]
    [InlineData(MemberLanguage.English, "{0} raised a glass to your new beer: La Factice Blonde")]
    public async Task Tells_a_member_who_cheers_their_new_beer(MemberLanguage language, string title)
    {
        var name = $"Emma{_suffix}";
        using var emma = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: name, language: language);
        await _phone.RegisterAsync(emma);
        var beer = PostgresApiFixture.Blonde.Value;

        using var cheered = await _lucas.PutAsync(
            new Uri($"/members/{name}/collection/{beer}/cheer", UriKind.Relative),
            content: null,
            Cancelled);

        cheered.StatusCode.Should().Be(HttpStatusCode.NoContent);
        var shown = _phone.ShownBy(api.Push).Should().ContainSingle().Subject;
        shown.GetProperty("title").GetString().Should().Be(title.Replace("{0}", Lucas, StringComparison.Ordinal));
        shown.GetProperty("tag").GetString().Should().Be($"cheer-{Lucas}");
        shown.GetProperty("navigate").GetString().Should().Be($"http://localhost:5183/app/collection/{beer}");
    }

    [Fact]
    public async Task Gives_the_number_of_new_notifications_to_the_icon_of_the_app()
    {
        await _phone.RegisterAsync(_adrien);
        await api.InDatabaseAsync(context => context.Sessions
            .Where(session => context.Devices.Any(device => device.SessionHash == session.TokenHash))
            .ExecuteUpdateAsync(
                change => change.SetProperty(session => session.System, DeviceSystem.Iphone),
                Cancelled));
        using var emma = await api.CreateMemberClientAsync();

        await FollowAsync(_lucas, Adrien);
        await FollowAsync(emma, Adrien);

        api.Push.ReceivedAt(_phone.Address)
            .Select(push => _phone.Open(push).GetProperty("app_badge").GetInt32())
            .Should().Equal(1, 2);
    }

    [Fact]
    public async Task Leaves_the_icon_alone_on_an_unknown_device()
    {
        await _phone.RegisterAsync(_adrien);

        await FollowAsync(_lucas, Adrien);

        var push = api.Push.ReceivedAt(_phone.Address).Should().ContainSingle().Subject;
        _phone.Open(push).TryGetProperty("app_badge", out _).Should().BeFalse();
    }

    [Fact]
    public async Task Never_writes_the_address_of_a_device_in_the_logs()
    {
        await _phone.RegisterAsync(_adrien);
        api.Push.Refuse(_phone.Address, HttpStatusCode.BadRequest);

        await FollowAsync(_lucas, Adrien);

        api.Logs.Lines.Should().Contain(line => line.Contains("refused a notification", StringComparison.Ordinal))
            .And.NotContain(line => line.Contains(new Uri(_phone.Address).AbsolutePath, StringComparison.Ordinal));
    }

    [Fact]
    public async Task Tells_a_member_once_whatever_the_number_of_follows_and_cheers()
    {
        await _phone.RegisterAsync(_adrien);
        await api.CollectAsync(Adrien, [PostgresApiFixture.Blonde]);
        var cheer = $"/members/{Uri.EscapeDataString(Adrien)}/collection/{PostgresApiFixture.Blonde.Value}/cheer";
        var follow = $"/me/following/{Uri.EscapeDataString(Adrien)}";

        foreach (var path in Enumerable.Repeat(new[] { follow, cheer }, 3).SelectMany(paths => paths))
        {
            using var done = await _lucas.PutAsync(new Uri(path, UriKind.Relative), content: null, Cancelled);
            done.EnsureSuccessStatusCode();
            using var undone = await _lucas.DeleteAsync(new Uri(path, UriKind.Relative), Cancelled);
            undone.EnsureSuccessStatusCode();
        }

        _phone.ShownBy(api.Push).Should().HaveCount(2);
    }

    [Fact]
    public async Task Tells_a_member_again_the_day_after()
    {
        await _phone.RegisterAsync(_adrien);
        await FollowAsync(_lucas, Adrien);
        await api.InDatabaseAsync(context => context.Follows.ExecuteDeleteAsync(Cancelled));
        await api.InDatabaseAsync(context => context.SentNotifications.ExecuteUpdateAsync(
            change => change.SetProperty(sent => sent.SentAt, sent => sent.SentAt.AddDays(-1)),
            Cancelled));

        await FollowAsync(_lucas, Adrien);

        _phone.ShownBy(api.Push).Should().HaveCount(2);
    }

    [Fact]
    public async Task Writes_in_the_language_of_the_member()
    {
        var name = $"Emma{_suffix}";
        using var emma = await api.CreateMemberClientAsync(name: name, language: MemberLanguage.English);
        await _phone.RegisterAsync(emma);

        await FollowAsync(_lucas, name);

        var shown = _phone.ShownBy(api.Push).Should().ContainSingle().Subject;
        shown.GetProperty("title").GetString().Should().Be($"{Lucas} follows you");
        shown.GetProperty("lang").GetString().Should().Be("en");
    }

    [Fact]
    public async Task Signs_with_the_key_that_the_browsers_receive()
    {
        var answer = await _adrien.GetFromJsonAsync<JsonElement>(new Uri("/me/push-key", UriKind.Relative), Cancelled);
        var key = answer.GetProperty("key").GetString();
        await _phone.RegisterAsync(_adrien);

        await FollowAsync(_lucas, Adrien);

        var authorization = api.Push.ReceivedAt(_phone.Address).Should().ContainSingle().Subject.Authorization;
        authorization.Should().StartWith("vapid ").And.Contain($"k={key}");
        var token = authorization.Split("t=")[1].Split(',')[0].Split('.');
        IsSignedBy(key!, token).Should().BeTrue();
        var claims = JsonSerializer.Deserialize<JsonElement>(Base64Url.DecodeFromChars(token[1]));
        claims.GetProperty("aud").GetString().Should().Be("https://web.push.apple.com");
        claims.GetProperty("sub").GetString().Should().StartWith("https://");
    }

    [Fact]
    public async Task Says_nothing_of_a_follow_already_known()
    {
        await _phone.RegisterAsync(_adrien);

        await FollowAsync(_lucas, Adrien);
        await FollowAsync(_lucas, Adrien);

        api.Push.ReceivedAt(_phone.Address).Should().ContainSingle();
    }

    [Fact]
    public async Task Leaves_alone_a_device_that_was_removed()
    {
        await _phone.RegisterAsync(_adrien);
        using var removed = await _adrien.DeleteAsync(DevicePath, Cancelled);
        removed.StatusCode.Should().Be(HttpStatusCode.NoContent);

        await ExpectSilenceAsync();
    }

    [Fact]
    public async Task Leaves_alone_the_device_of_a_member_who_signed_out()
    {
        await _phone.RegisterAsync(_adrien);
        using var closed = await _adrien.DeleteAsync(new Uri("/auth/sessions", UriKind.Relative), Cancelled);
        closed.EnsureSuccessStatusCode();

        await ExpectSilenceAsync();
        (await CountDevicesAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Leaves_alone_the_device_of_an_expired_session()
    {
        await _phone.RegisterAsync(_adrien);
        await api.InDatabaseAsync(context => context.Sessions
            .Where(session => context.Devices.Any(device => device.SessionHash == session.TokenHash))
            .ExecuteUpdateAsync(
                change => change.SetProperty(session => session.ExpiresAt, TimeProvider.System.GetUtcNow()),
                Cancelled));

        await ExpectSilenceAsync();
    }

    [Fact]
    public async Task Gives_a_device_to_the_last_member_who_registers_it()
    {
        await _phone.RegisterAsync(_lucas);
        await _phone.RegisterAsync(_adrien);
        await _phone.RegisterAsync(_adrien);

        await FollowAsync(_adrien, Lucas);
        api.Push.ReceivedAt(_phone.Address).Should().BeEmpty();

        await FollowAsync(_lucas, Adrien);
        api.Push.ReceivedAt(_phone.Address).Should().ContainSingle();
    }

    [Theory]
    [InlineData(HttpStatusCode.Gone, 0)]
    [InlineData(HttpStatusCode.NotFound, 0)]
    [InlineData(HttpStatusCode.TooManyRequests, 1)]
    [InlineData(HttpStatusCode.InternalServerError, 1)]
    public async Task Forgets_only_a_device_that_no_longer_exists(HttpStatusCode refusal, int kept)
    {
        await _phone.RegisterAsync(_adrien);
        api.Push.Refuse(_phone.Address, refusal);

        await FollowAsync(_lucas, Adrien);

        (await CountDevicesAsync()).Should().Be(kept);
    }

    [Fact]
    public void Never_holds_a_member_back_for_more_than_two_seconds()
    {
        using var scope = api.CreateScope();
        using var http = scope.ServiceProvider.GetRequiredService<IHttpClientFactory>().CreateClient(nameof(IPushSender));

        http.Timeout.Should().Be(TimeSpan.FromSeconds(2));
    }

    [Fact]
    public async Task Follows_even_when_no_push_service_answers()
    {
        await _phone.RegisterAsync(_adrien);

        api.Push.Failure = new HttpRequestException("down");
        await FollowAsync(_lucas, Adrien);
        using var other = await api.CreateMemberClientAsync();
        api.Push.Failure = new TaskCanceledException("silent");
        await FollowAsync(other, Adrien);
        api.Push.Failure = null;

        (await CountDevicesAsync()).Should().Be(1);
        (await _adrien.GetFromJsonAsync<JsonElement>(new Uri("/me/followers", UriKind.Relative), Cancelled))
            .GetArrayLength().Should().Be(2);
    }

    [Fact]
    public async Task Forgets_a_device_whose_key_is_no_point_of_the_curve()
    {
        var registration = new
        {
            address = _phone.Address,
            publicKey = Base64Url.EncodeToString([4, .. Enumerable.Repeat((byte)1, 64)]),
            secret = Base64Url.EncodeToString(new byte[16]),
        };
        using var kept = await _adrien.PutAsJsonAsync(DevicePath, registration, Cancelled);
        kept.StatusCode.Should().Be(HttpStatusCode.NoContent);

        await ExpectSilenceAsync();
        (await CountDevicesAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Refuses_an_address_that_belongs_to_no_push_service()
    {
        var registration = new
        {
            address = "https://169.254.169.254/computeMetadata/v1/",
            publicKey = Base64Url.EncodeToString([4, .. new byte[64]]),
            secret = Base64Url.EncodeToString(new byte[16]),
        };

        using var refused = await _adrien.PutAsJsonAsync(DevicePath, registration, Cancelled);

        refused.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CountDevicesAsync()).Should().Be(0);
    }

    private static bool IsSignedBy(string key, string[] token)
    {
        using var verifier = ECDsa.Create(new ECParameters
        {
            Curve = ECCurve.NamedCurves.nistP256,
            Q = FakeDevice.PointFrom(Base64Url.DecodeFromChars(key)),
        });
        return verifier.VerifyData(
            Encoding.ASCII.GetBytes($"{token[0]}.{token[1]}"),
            Base64Url.DecodeFromChars(token[2]),
            HashAlgorithmName.SHA256);
    }

    private static async Task FollowAsync(HttpClient follower, string followed)
    {
        var path = new Uri($"/me/following/{Uri.EscapeDataString(followed)}", UriKind.Relative);
        using var answer = await follower.PutAsync(path, content: null, Cancelled);
        answer.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task ExpectSilenceAsync()
    {
        await FollowAsync(_lucas, Adrien);
        api.Push.ReceivedAt(_phone.Address).Should().BeEmpty();
    }

    private Task<int> CountDevicesAsync()
    {
        PushAddress.TryCreate(_phone.Address, out var address);
        return api.InDatabaseAsync(context =>
            context.Devices.CountAsync(device => device.Address == address, Cancelled));
    }
}
