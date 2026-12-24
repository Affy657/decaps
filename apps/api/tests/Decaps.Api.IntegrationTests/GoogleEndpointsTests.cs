using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.WebUtilities;

namespace Decaps.Api.IntegrationTests;

public sealed class GoogleEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string ReturnScreen = "/app/sign-in/google";
    private const string Refused = $"{ReturnScreen}?problem=refused";

    private static int _people;

    private readonly string _screenKey = Guid.CreateVersion7().ToString();
    private readonly string _email = $"google{Interlocked.Increment(ref _people)}@gmail.com";

    [Fact]
    public async Task Goes_from_google_to_a_profile_then_back_in_without_the_invitation()
    {
        using var phone = api.CreateClient();

        (await SignInAsync(phone, PostgresApiFixture.Invitation)).Should().BeTrue("the person is new");
        using var created = await phone.PostAsJsonAsync(
            Address("/me"),
            new { username = "Googler", badgeColor = "green", language = "french", adultConfirmed = true },
            Cancelled);
        created.StatusCode.Should().Be(HttpStatusCode.OK);

        (await SignInAsync(phone, invitation: null)).Should().BeFalse("the member already has a profile");
        var profile = await phone.GetFromJsonAsync<ProfileResponse>(Address("/me"), ApiJson.Options, Cancelled);
        profile!.Username.Should().Be("Googler");
    }

    [Fact]
    public async Task Asks_google_for_the_address_and_nothing_more()
    {
        using var phone = api.CreateClient();

        var asked = await StartAsync(phone);

        asked.GetLeftPart(UriPartial.Path).Should().Be("https://accounts.google.com/o/oauth2/v2/auth");
        var query = QueryHelpers.ParseQuery(asked.Query);
        query["client_id"].ToString().Should().Be(FakeGoogle.ClientId);
        query["redirect_uri"].ToString().Should().Be(FakeGoogle.ReturnAddress);
        query["response_type"].ToString().Should().Be("code");
        query["scope"].ToString().Should().Be("openid email");
        query["nonce"].ToString().Should().Be(ScreenHash.Of(_screenKey).Value);
    }

    [Theory]
    [InlineData("")]
    [InlineData("?screen=short")]
    public async Task Starts_nothing_without_the_hash_of_a_screen(string query)
    {
        using var phone = api.CreateClient();

        using var answer = await phone.GetAsync(Address($"/auth/google{query}"), Cancelled);

        answer.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Tells_a_stranger_that_an_invitation_is_needed()
    {
        using var phone = api.CreateClient();

        using var answer = await OpenAsync(phone, await ReceiveCodeAsync(phone), _screenKey, invitation: "guess");

        await ShouldRefuseAsync(answer, HttpStatusCode.Forbidden, "notInvited");
        answer.Headers.Contains("Set-Cookie").Should().BeFalse();
    }

    [Theory]
    [InlineData("email_verified", false)]
    [InlineData("email", "person@example.com")]
    public async Task Sends_to_the_email_code_an_address_that_google_does_not_manage(string claim, object value)
    {
        (await ReturnWithAsync(claim, value)).Should().Be($"{ReturnScreen}?problem=unmanagedAddress");
    }

    [Theory]
    [InlineData("iss", "https://accounts.example.com")]
    [InlineData("aud", "another-client")]
    [InlineData("exp", 1)]
    [InlineData("nonce", "another-screen")]
    [InlineData("nonce", null)]
    [InlineData("email", null)]
    public async Task Refuses_an_identity_that_is_not_for_this_sign_in(string claim, object? value)
    {
        (await ReturnWithAsync(claim, value)).Should().Be(Refused);
    }

    [Fact]
    public async Task Accepts_the_address_of_an_organization_that_google_manages()
    {
        using var phone = api.CreateClient();
        var asked = await StartAsync(phone);
        var identity = IdentityOf(asked);
        identity["email"] = "person@example.com";
        identity["hd"] = "example.com";

        (await ReturnAsync(phone, StateOf(asked), api.Google.GiveCodeFor(identity)))
            .Should().StartWith($"{ReturnScreen}?code=");
    }

    [Theory]
    [InlineData("never-given")]
    [InlineData(FakeGoogle.CodeOfAnOutage)]
    [InlineData(FakeGoogle.UnreadableCode)]
    [InlineData(FakeGoogle.CodeOfABug)]
    public async Task Refuses_a_code_that_google_does_not_exchange(string code)
    {
        using var phone = api.CreateClient();
        var asked = await StartAsync(phone);

        (await ReturnAsync(phone, StateOf(asked), code)).Should().Be(Refused);
    }

    [Fact]
    public async Task Refuses_a_return_that_the_app_did_not_ask_for()
    {
        using var phone = api.CreateClient();
        var asked = await StartAsync(phone);
        var state = StateOf(asked);

        foreach (var forged in new[] { "", "forged", "a.b", state.Replace(ScreenHash.Of(_screenKey).Value, ScreenHash.Of("another").Value, StringComparison.Ordinal) })
        {
            (await ReturnAsync(phone, forged, api.Google.GiveCodeFor(IdentityOf(asked)))).Should().Be(Refused);
        }

        using var cancelled = await phone.GetAsync(
            Address($"/auth/google/return?error=access_denied&state={state}"),
            Cancelled);
        cancelled.Headers.Location!.OriginalString.Should().Be(Refused);
    }

    [Fact]
    public async Task Opens_nothing_for_another_screen_and_burns_the_code()
    {
        using var phone = api.CreateClient();
        var code = await ReceiveCodeAsync(phone);

        using var stolen = await OpenAsync(phone, code, "key of another screen");
        await ShouldRefuseAsync(stolen, HttpStatusCode.BadRequest, "expiredCode");
        using var late = await OpenAsync(phone, code, _screenKey);
        await ShouldRefuseAsync(late, HttpStatusCode.BadRequest, "expiredCode");
    }

    [Fact]
    public async Task Opens_one_session_when_the_code_arrives_twice_at_once()
    {
        using var phone = api.CreateClient();
        var code = await ReceiveCodeAsync(phone);

        var answers = await Task.WhenAll(Enumerable.Range(0, 24).Select(async _ =>
        {
            using var answer = await OpenAsync(phone, code, _screenKey);
            return answer.StatusCode;
        }));

        answers.Should().ContainSingle(status => status == HttpStatusCode.OK);
    }

    [Fact]
    public async Task Keeps_neither_the_address_nor_the_code_in_the_database()
    {
        using var phone = api.CreateClient();
        var code = await ReceiveCodeAsync(phone);

        (await api.ReadEveryRowAsync()).Should().NotContain(_email).And.NotContain(code).And.NotContain(_screenKey);
    }

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private static Uri Address(string path) => new(path, UriKind.Relative);

    private static string StateOf(Uri asked) => QueryHelpers.ParseQuery(asked.Query)["state"].ToString();

    private static async Task<string> ReturnAsync(HttpClient client, string state, string code)
    {
        using var answer = await client.GetAsync(Address($"/auth/google/return?code={code}&state={state}"), Cancelled);
        answer.StatusCode.Should().Be(HttpStatusCode.Redirect);
        return answer.Headers.Location!.OriginalString;
    }

    private static Task<HttpResponseMessage> OpenAsync(
        HttpClient client,
        string code,
        string screenKey,
        string? invitation = PostgresApiFixture.Invitation) =>
        client.PostAsJsonAsync(Address("/auth/google/sessions"), new { code, screenKey, invitation }, Cancelled);

    private static async Task ShouldRefuseAsync(HttpResponseMessage answer, HttpStatusCode status, string code)
    {
        answer.StatusCode.Should().Be(status);
        using var problem = await answer.Content.ReadFromJsonAsync<JsonDocument>(Cancelled);
        problem!.RootElement.GetProperty("code").GetString().Should().Be(code);
    }

    private Dictionary<string, object?> IdentityOf(Uri asked) =>
        FakeGoogle.IdentityOf(_email, QueryHelpers.ParseQuery(asked.Query)["nonce"].ToString());

    private async Task<Uri> StartAsync(HttpClient client)
    {
        using var answer = await client.GetAsync(
            Address($"/auth/google?screen={ScreenHash.Of(_screenKey).Value}"),
            Cancelled);
        answer.StatusCode.Should().Be(HttpStatusCode.Redirect);
        return answer.Headers.Location!;
    }

    private async Task<string> ReturnWithAsync(string claim, object? value)
    {
        using var phone = api.CreateClient();
        var asked = await StartAsync(phone);
        var identity = IdentityOf(asked);
        identity[claim] = value;
        return await ReturnAsync(phone, StateOf(asked), api.Google.GiveCodeFor(identity));
    }

    private async Task<string> ReceiveCodeAsync(HttpClient client)
    {
        var asked = await StartAsync(client);
        var landing = await ReturnAsync(client, StateOf(asked), api.Google.GiveCodeFor(IdentityOf(asked)));
        landing.Should().StartWith($"{ReturnScreen}?code=");
        return landing[$"{ReturnScreen}?code=".Length..];
    }

    private async Task<bool> SignInAsync(HttpClient client, string? invitation)
    {
        using var opened = await OpenAsync(client, await ReceiveCodeAsync(client), _screenKey, invitation);
        opened.StatusCode.Should().Be(HttpStatusCode.OK);
        return (await opened.Content.ReadFromJsonAsync<SessionResponse>(ApiJson.Options, Cancelled))!.ProfileNeeded;
    }
}
