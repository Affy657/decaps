using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Web;
using AwesomeAssertions;
using Decaps.Api.Assistants;
using Decaps.Api.Errors;
using Decaps.Domain.Assistants;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class AssistantConnectionTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string Site = "http://localhost:5183";

    [Fact]
    public async Task Tells_an_unknown_caller_where_to_ask_for_an_access()
    {
        using var client = api.CreateClient();

        using var refused = await client.PostAsJsonAsync("/api/mcp", new { }, TestContext.Current.CancellationToken);

        refused.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        var metadata = $"{Site}/.well-known/oauth-protected-resource/api/mcp";
        refused.Headers.WwwAuthenticate.ToString().Should().Be($"Bearer resource_metadata=\"{metadata}\"");
        var resource = await client.ReadAsync<JsonElement>(new Uri(metadata).AbsolutePath);
        resource.GetProperty("resource").GetString().Should().Be($"{Site}/api/mcp");
        resource.GetProperty("authorization_servers")[0].GetString().Should().Be(Site);
    }

    [Fact]
    public async Task Describes_the_connection_as_Claude_expects_it()
    {
        using var client = api.CreateClient();

        var server = await client.ReadAsync<JsonElement>("/.well-known/oauth-authorization-server");

        server.GetProperty("issuer").GetString().Should().Be(Site);
        server.GetProperty("authorization_endpoint").GetString().Should().Be($"{Site}/app/admin/assistant/authorization");
        server.GetProperty("token_endpoint").GetString().Should().Be($"{Site}/api/assistant/tokens");
        server.GetProperty("client_id_metadata_document_supported").GetBoolean().Should().BeTrue();
        server.GetProperty("token_endpoint_auth_methods_supported")[0].GetString().Should().Be("none");
        server.GetProperty("code_challenge_methods_supported")[0].GetString().Should().Be("S256");
        server.GetProperty("grant_types_supported").GetArrayLength().Should().Be(2);
    }

    [Fact]
    public async Task Connects_then_refreshes_then_closes()
    {
        using var admin = await api.CreateAdminClientAsync();
        (await ReadAccessAsync(admin)).Should().BeNull();

        var code = await ApproveAsync(admin);
        (await ReadAccessAsync(admin)).Should().BeNull();
        var first = await AskAsync(SampleAssistant.FormOf(code));
        var second = await AskAsync(SampleAssistant.RefreshFormOf(RefreshTokenOf(first)));

        second.GetProperty("token_type").GetString().Should().Be("Bearer");
        second.GetProperty("expires_in").GetInt32().Should().Be(3_600);
        (await PingAsync(TokenOf(first))).Should().Be(HttpStatusCode.Unauthorized);
        (await PingAsync(TokenOf(second))).Should().Be(HttpStatusCode.OK);
        var access = await ReadAccessAsync(admin);
        access!.ExpiresAt.Should().Be(access.ApprovedAt.AddDays(30));
        var rows = await api.ReadEveryRowAsync();
        rows.Should().NotContainAny(code, TokenOf(first), TokenOf(second), RefreshTokenOf(second));

        using var closed = await admin.DeleteAsync(new Uri("/admin/assistant", UriKind.Relative), TestContext.Current.CancellationToken);

        closed.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await PingAsync(TokenOf(second))).Should().Be(HttpStatusCode.Unauthorized);
        (await ReadAccessAsync(admin)).Should().BeNull();
    }

    [Fact]
    public async Task Closes_everything_when_a_code_comes_back()
    {
        using var admin = await api.CreateAdminClientAsync();
        var code = await ApproveAsync(admin);
        var given = await AskAsync(SampleAssistant.FormOf(code));

        (await AskAsync(SampleAssistant.FormOf(code), HttpStatusCode.BadRequest)).GetProperty("error").GetString()
            .Should().Be("invalid_grant");

        (await PingAsync(TokenOf(given))).Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Closes_everything_when_an_older_refresh_token_comes_back()
    {
        using var admin = await api.CreateAdminClientAsync();
        var first = await AskAsync(SampleAssistant.FormOf(await ApproveAsync(admin)));
        var second = await AskAsync(SampleAssistant.RefreshFormOf(RefreshTokenOf(first)));
        var third = await AskAsync(SampleAssistant.RefreshFormOf(RefreshTokenOf(second)));

        await AskAsync(SampleAssistant.RefreshFormOf(RefreshTokenOf(first)), HttpStatusCode.BadRequest);

        (await PingAsync(TokenOf(third))).Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Keeps_both_answers_of_two_refreshes_that_arrive_together()
    {
        using var admin = await api.CreateAdminClientAsync();
        var first = await AskAsync(SampleAssistant.FormOf(await ApproveAsync(admin)));
        var form = SampleAssistant.RefreshFormOf(RefreshTokenOf(first));

        var answers = await Task.WhenAll(AskAsync(form), AskAsync(form));

        foreach (var answer in answers)
        {
            (await PingAsync(TokenOf(answer))).Should().Be(HttpStatusCode.OK);
        }
    }

    [Fact]
    public async Task Gives_one_answer_to_two_uses_of_a_code_that_arrive_together()
    {
        using var admin = await api.CreateAdminClientAsync();
        var code = await ApproveAsync(admin);
        using var client = api.CreateClient();

        var answers = await Task.WhenAll(PostAsync(client, code), PostAsync(client, code));

        answers.Should().BeEquivalentTo([HttpStatusCode.OK, HttpStatusCode.BadRequest]);
    }

    [Theory]
    [InlineData("grant_type", "password", "unsupported_grant_type")]
    [InlineData("grant_type", "", "unsupported_grant_type")]
    [InlineData("code_verifier", "", "invalid_request")]
    [InlineData("client_id", "", "invalid_request")]
    [InlineData("code", "unknown", "invalid_grant")]
    [InlineData("client_id", "https://claude.ai/other", "invalid_grant")]
    [InlineData("resource", "https://another.example/mcp", "invalid_target")]
    public async Task Says_why_it_gives_no_token(string field, string value, string error)
    {
        using var admin = await api.CreateAdminClientAsync();
        var form = SampleAssistant.FormOf(await ApproveAsync(admin));
        form[field] = value;

        (await AskAsync(form, HttpStatusCode.BadRequest)).GetProperty("error").GetString().Should().Be(error);
    }

    [Fact]
    public async Task Refuses_an_approval_for_anyone_but_Claude()
    {
        using var admin = await api.CreateAdminClientAsync();

        using var refused = await admin.PostAsJsonAsync(
            SampleAssistant.Authorizations,
            SampleAssistant.Request with { RedirectUri = "https://another.example/callback" },
            TestContext.Current.CancellationToken);

        refused.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var problem = await refused.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken);
        problem!.Code.Should().Be(ErrorCode.NotFromClaude);
    }

    [Fact]
    public async Task Opens_nothing_else_with_the_token_and_nothing_here_with_a_session()
    {
        using var admin = await api.CreateAdminClientAsync();
        var token = TokenOf(await AskAsync(SampleAssistant.FormOf(await ApproveAsync(admin))));
        using var assistant = api.CreateClient();
        assistant.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        foreach (var route in new[] { "/me", "/me/collection", "/admin/assistant", "/admin/reviews" })
        {
            using var refused = await assistant.GetAsync(new Uri(route, UriKind.Relative), TestContext.Current.CancellationToken);
            refused.StatusCode.Should().Be(HttpStatusCode.Unauthorized, route);
        }

        using var withSession = await admin.PostAsJsonAsync("/mcp", new { }, TestContext.Current.CancellationToken);
        withSession.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Closes_with_the_keys_of_the_admin()
    {
        using var admin = await api.CreateAdminClientAsync();
        var token = TokenOf(await AskAsync(SampleAssistant.FormOf(await ApproveAsync(admin))));

        await api.ForgetAdminKeysAsync();

        (await PingAsync(token)).Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Leaves_with_the_account()
    {
        using var admin = await api.CreateAdminClientAsync();
        await AskAsync(SampleAssistant.FormOf(await ApproveAsync(admin)));

        using var deleted = await admin.DeleteAsync(new Uri("/me", UriKind.Relative), TestContext.Current.CancellationToken);

        deleted.EnsureSuccessStatusCode();
        (await api.InDatabaseAsync(context => context.AssistantAccesses.CountAsync(TestContext.Current.CancellationToken)))
            .Should().Be(0);
    }

    private static string TokenOf(JsonElement given) => given.GetProperty("access_token").GetString()!;

    private static string RefreshTokenOf(JsonElement given) => given.GetProperty("refresh_token").GetString()!;

    private static async Task<AssistantAccessResponse?> ReadAccessAsync(HttpClient admin) =>
        (await admin.ReadAsync<AssistantResponse>("/admin/assistant")).Access;

    private static async Task<string> ApproveAsync(HttpClient admin)
    {
        using var approved = await admin.PostAsJsonAsync(
            SampleAssistant.Authorizations,
            SampleAssistant.Request,
            TestContext.Current.CancellationToken);
        approved.StatusCode.Should().Be(HttpStatusCode.OK);
        var answer = await approved.Content.ReadFromJsonAsync<AuthorizationResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        return HttpUtility.ParseQueryString(answer!.Address.Query)["code"]!;
    }

    private static async Task<HttpStatusCode> PostAsync(HttpClient client, string code)
    {
        using var form = new FormUrlEncodedContent(SampleAssistant.FormOf(code));
        using var answer = await client.PostAsync(
            new Uri("/api/assistant/tokens", UriKind.Relative),
            form,
            TestContext.Current.CancellationToken);
        return answer.StatusCode;
    }

    private async Task<JsonElement> AskAsync(
        Dictionary<string, string> fields,
        HttpStatusCode expected = HttpStatusCode.OK)
    {
        using var client = api.CreateClient();
        using var form = new FormUrlEncodedContent(fields);
        using var answer = await client.PostAsync(
            new Uri("/api/assistant/tokens", UriKind.Relative),
            form,
            TestContext.Current.CancellationToken);
        answer.StatusCode.Should().Be(expected);
        answer.Headers.CacheControl!.NoStore.Should().BeTrue();
        return await answer.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
    }

    private async Task<HttpStatusCode> PingAsync(string token)
    {
        using var client = api.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/mcp");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        request.Headers.Accept.ParseAdd("application/json, text/event-stream");
        request.Content = JsonContent.Create(new { jsonrpc = "2.0", id = 1, method = "tools/list" });
        using var answer = await client.SendAsync(request, TestContext.Current.CancellationToken);
        return answer.StatusCode;
    }
}
