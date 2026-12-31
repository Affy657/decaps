using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class NotificationTrialTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IDisposable
{
    private static readonly Uri Trial = new("/admin/notifications/trial", UriKind.Relative);

    private static readonly string[] Muted = ["cheerReceived"];

    private readonly FakeDevice _phone = new();

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public void Dispose() => _phone.Dispose();

    [Fact]
    public async Task Rings_the_phone_of_the_admin_who_asks()
    {
        using var admin = await api.CreateAdminClientAsync();
        await _phone.RegisterAsync(admin);

        using var answer = await admin.PostAsJsonAsync(Trial, new { kind = "cheerReceived" }, Cancelled);

        answer.StatusCode.Should().Be(HttpStatusCode.OK);
        var trial = await answer.Content.ReadFromJsonAsync<JsonElement>(Cancelled);
        trial.GetProperty("devices").GetInt32().Should().Be(1);
        trial.GetProperty("reached").GetInt32().Should().Be(1);
        var shown = _phone.ShownBy(api.Push).Should().ContainSingle().Subject;
        shown.GetProperty("title").GetString().Should().StartWith("Admin a trinqué à ta découverte : ");
    }

    [Fact]
    public async Task Tells_the_admin_that_this_kind_is_muted()
    {
        using var admin = await api.CreateAdminClientAsync();
        await _phone.RegisterAsync(admin);
        using var muted = await admin.PutAsJsonAsync(
            new Uri("/me/notifications/muted", UriKind.Relative),
            new { kinds = Muted },
            Cancelled);
        muted.EnsureSuccessStatusCode();

        using var answer = await admin.PostAsJsonAsync(Trial, new { kind = "cheerReceived" }, Cancelled);

        var trial = await answer.Content.ReadFromJsonAsync<JsonElement>(Cancelled);
        trial.GetProperty("isMuted").GetBoolean().Should().BeTrue();
        _phone.ShownBy(api.Push).Should().BeEmpty();
    }

    [Fact]
    public async Task Rings_for_several_approvals()
    {
        using var admin = await api.CreateAdminClientAsync();
        await _phone.RegisterAsync(admin);

        using var answer = await admin.PostAsJsonAsync(Trial, new { kind = "additionApproved", isSeveral = true }, Cancelled);

        answer.EnsureSuccessStatusCode();
        _phone.ShownBy(api.Push).Should().ContainSingle()
            .Which.GetProperty("title").GetString().Should().Be("8 de tes ajouts sont validés, merci");
    }

    [Fact]
    public async Task Refuses_a_kind_that_does_not_exist()
    {
        using var admin = await api.CreateAdminClientAsync();

        using var answer = await admin.PostAsJsonAsync(Trial, new { kind = "advertising" }, Cancelled);

        answer.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}
