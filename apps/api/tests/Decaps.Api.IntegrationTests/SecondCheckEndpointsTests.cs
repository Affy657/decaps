using System.Net;
using System.Net.Http.Json;
using System.Text.RegularExpressions;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence;
using Microsoft.AspNetCore.Http.Metadata;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed partial class SecondCheckEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string Json = "application/json";
    private const string State = "/admin/second-check";
    private const string Key = "/admin/second-check/key";
    private const string Proofs = "/admin/second-check/proofs";
    private const string Stranger = "Nobody";

    private const string AuthorizationOfAnotherSite =
        """{"responseType":"code","clientId":"another","redirectUri":"another","codeChallenge":"","codeChallengeMethod":"S256"}""";

    private static readonly TimeSpan HalfAnHour = TimeSpan.FromMinutes(30);

    public static TheoryData<string, string, string?> SensitiveActions => new()
    {
        { "PUT", $"/admin/members/{Stranger}/strikes/{Guid.Empty}", """{"reason":"fakeBeer"}""" },
        { "DELETE", $"/admin/members/{Stranger}/strikes/{Guid.Empty}", null },
        { "PUT", $"/admin/members/{Stranger}/addition-block", null },
        { "DELETE", $"/admin/members/{Stranger}/addition-block", null },
        { "DELETE", $"/admin/beers/{Guid.Empty}", null },
        { "POST", "/admin/beers/merge", $$"""{"kept":"{{Guid.Empty}}","duplicate":"{{Guid.Empty}}"}""" },
        { "DELETE", "/admin/codes/02000000000930", null },
        { "PUT", "/admin/codes/02000000000930/replacement", """{"gtin":"02000000000947"}""" },
        { "PUT", "/admin/codes/02000000000930/beer", $$"""{"beer":"{{Guid.Empty}}"}""" },
        { "PUT", $"/admin/additions/{Guid.Empty}/rejection", """{"strike":"fakeBeer"}""" },
        { "PUT", $"/admin/extra-additions/{Guid.Empty}/rejection", """{"strike":"fakeBeer"}""" },
        { "PUT", $"/admin/change-requests/{Guid.Empty}/rejection", """{"strike":"fakeBeer"}""" },
        { "PUT", $"/admin/reports/{Guid.Empty}/approval", """{"strike":"offensiveContent"}""" },
        { "PUT", $"/admin/reports/{Guid.Empty}/rejection", """{"isAbusive":true}""" },
        { "POST", "/admin/assistant/authorizations", AuthorizationOfAnotherSite },
        { "POST", Key, null },
        { "PUT", Key, """{"code":"000000"}""" },
    };

    public static TheoryData<string, string?> OrdinaryDecisions => new()
    {
        { $"/admin/additions/{Guid.Empty}/rejection", null },
        { $"/admin/additions/{Guid.Empty}/rejection", """{"strike":null}""" },
        { $"/admin/extra-additions/{Guid.Empty}/rejection", null },
        { $"/admin/change-requests/{Guid.Empty}/rejection", """{"strike":null}""" },
        { $"/admin/reports/{Guid.Empty}/approval", """{"strike":null}""" },
        { $"/admin/reports/{Guid.Empty}/rejection", """{"isAbusive":false}""" },
    };

    [Fact]
    public async Task Closes_every_admin_route_until_the_check_is_passed()
    {
        using var admin = await api.CreateAdminClientAsync(isProven: false);
        using var scope = api.CreateScope();
        var routes = scope.ServiceProvider.GetRequiredService<EndpointDataSource>()
            .Endpoints.OfType<RouteEndpoint>()
            .Select(route => (
                Method: route.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods[0] ?? "GET",
                Path: route.RoutePattern.RawText ?? string.Empty,
                ContentType: route.Metadata.GetMetadata<IAcceptsMetadata>()?.ContentTypes[0] ?? Json))
            .Where(route => route.Path.StartsWith("/admin/", StringComparison.Ordinal)
                && !route.Path.StartsWith(State, StringComparison.Ordinal))
            .ToList();

        routes.Should().HaveCountGreaterThan(25);
        foreach (var (method, path, contentType) in routes)
        {
            var address = Parameter().Replace(path, Guid.Empty.ToString());
            (await SendAsync(admin, method, address, "{}", contentType)).Should().Be((HttpStatusCode.Forbidden, ErrorCode.SecondCheckNeeded), "{0} {1} is closed", method, path);
        }
    }

    [Theory]
    [MemberData(nameof(SensitiveActions))]
    public async Task Asks_for_another_code_before_a_sensitive_action(string method, string path, string? body)
    {
        using var opened = await api.CreateAdminClientAsync(provenSince: HalfAnHour);
        (await SendAsync(opened, "GET", "/admin/reviews")).Status.Should().Be(HttpStatusCode.OK);
        var before = await api.ReadEveryRowAsync();
        (await SendAsync(opened, method, path, body)).Should().Be((HttpStatusCode.Forbidden, ErrorCode.SecondCheckNeeded));
        (await api.ReadEveryRowAsync()).Should().Be(before);

        (await SendAsync(opened, "POST", Proofs, $$"""{"code":"{{PostgresApiFixture.AdminAppCode}}"}""")).Status
            .Should().Be(HttpStatusCode.NoContent);

        (await SendAsync(opened, method, path, body)).Status.Should().NotBe(HttpStatusCode.Forbidden);
    }

    [Theory]
    [MemberData(nameof(OrdinaryDecisions))]
    public async Task Lets_a_decision_without_a_strike_go_through(string path, string? body)
    {
        using var opened = await api.CreateAdminClientAsync(provenSince: HalfAnHour);

        (await SendAsync(opened, "PUT", path, body)).Status.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Sets_the_check_up_then_gives_the_recovery_codes_once()
    {
        using var admin = await api.CreateAdminClientAsync(isProven: false);
        await api.ForgetAdminKeysAsync();
        (await admin.ReadAsync<SecondCheckResponse>(State))
            .Should().Be(new SecondCheckResponse(IsSetUp: false, IsOpen: false, RecoveryCodesLeft: 0));

        var secret = await ProposeAsync(admin);
        using var confirmed = await admin.PutAsJsonAsync(
            new Uri(Key, UriKind.Relative),
            new SecondCheckCodeBody(CodeOf(secret)),
            TestContext.Current.CancellationToken);

        confirmed.StatusCode.Should().Be(HttpStatusCode.OK);
        var codes = await confirmed.Content.ReadFromJsonAsync<RecoveryCodesResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        codes!.Codes.Should().HaveCount(10);
        (await admin.ReadAsync<SecondCheckResponse>(State))
            .Should().Be(new SecondCheckResponse(IsSetUp: true, IsOpen: true, RecoveryCodesLeft: 10));
        var rows = await api.ReadEveryRowAsync();
        rows.Should().NotContainAny(codes.Codes);
        rows.Should().NotContain(Convert.ToBase64String(secret.Bytes.Span)).And.NotContain(secret.ToBase32());

        (await SendAsync(admin, "POST", Proofs, $$"""{"code":"{{codes.Codes[0]}}"}""")).Status
            .Should().Be(HttpStatusCode.NoContent);
        (await admin.ReadAsync<SecondCheckResponse>(State)).RecoveryCodesLeft.Should().Be(9);
    }

    [Fact]
    public async Task Stops_after_five_wrong_codes()
    {
        using var admin = await api.CreateAdminClientAsync(isProven: false);
        for (var attempt = 1; attempt < 5; attempt++)
        {
            (await SendAsync(admin, "POST", Proofs, """{"code":"AAAAA-AAAAA"}"""))
                .Should().Be((HttpStatusCode.BadRequest, ErrorCode.WrongCode));
        }

        (await SendAsync(admin, "POST", Proofs, """{"code":"AAAAA-AAAAA"}"""))
            .Should().Be((HttpStatusCode.TooManyRequests, ErrorCode.TooManyWrongCodes));
        (await SendAsync(admin, "POST", Proofs, $$"""{"code":"{{PostgresApiFixture.AdminAppCode}}"}"""))
            .Should().Be((HttpStatusCode.TooManyRequests, ErrorCode.TooManyWrongCodes));
        (await SendAsync(admin, "PUT", Key, $$"""{"code":"{{PostgresApiFixture.AdminAppCode}}"}"""))
            .Should().Be((HttpStatusCode.Forbidden, ErrorCode.SecondCheckNeeded));
    }

    [Fact]
    public async Task Accepts_a_code_from_one_of_two_requests_that_arrive_together()
    {
        using var admin = await api.CreateAdminClientAsync(isProven: false);
        var body = $$"""{"code":"{{PostgresApiFixture.AdminAppCode}}"}""";

        var answers = await Task.WhenAll(SendAsync(admin, "POST", Proofs, body), SendAsync(admin, "POST", Proofs, body));

        answers.Select(answer => answer.Status)
            .Should().BeEquivalentTo([HttpStatusCode.NoContent, HttpStatusCode.BadRequest]);
    }

    [Fact]
    public async Task Survives_the_deletion_of_the_account()
    {
        using var admin = await api.CreateAdminClientAsync(isProven: false);
        using var deleted = await admin.DeleteAsync(new Uri("/me", UriKind.Relative), TestContext.Current.CancellationToken);
        deleted.EnsureSuccessStatusCode();

        (await api.InDatabaseAsync(context => context.AdminKeys.CountAsync(TestContext.Current.CancellationToken)))
            .Should().Be(1);
    }

    [Fact]
    public async Task Starts_over_when_the_phone_and_the_recovery_codes_are_both_lost()
    {
        using var admin = await api.CreateAdminClientAsync();

        var (exitCode, _, error) = await CommandLine.RunAsync(
            "Decaps.Api",
            ["forget-admin-keys"],
            api.ConnectionString,
            photoBucket: "decaps-member-photos");

        exitCode.Should().Be(0, error);
        (await admin.ReadAsync<SecondCheckResponse>(State))
            .Should().Be(new SecondCheckResponse(IsSetUp: false, IsOpen: false, RecoveryCodesLeft: 0));
        (await SendAsync(admin, "GET", "/admin/reviews")).Code.Should().Be(ErrorCode.SecondCheckNeeded);
        await ProposeAsync(admin);
    }

    private static string CodeOf(AuthenticatorSecret secret) => secret.CodeAt(TimeProvider.System.GetUtcNow()).Value;

    private async Task<AuthenticatorSecret> ProposeAsync(HttpClient admin)
    {
        using var proposed = await admin.PostAsync(
            new Uri(Key, UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        proposed.EnsureSuccessStatusCode();
        var key = await proposed.Content.ReadFromJsonAsync<ProposedKeyResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        key!.Address.Query.Should().Contain(key.Secret);
        using var scope = api.CreateScope();
        var pending = await scope.ServiceProvider.GetRequiredService<DecapsDbContext>().AdminKeys
            .SingleAsync(TestContext.Current.CancellationToken);
        var stored = scope.ServiceProvider.GetRequiredService<IAdminKeySeal>()
            .Open(pending.SealedProposal!, pending.EmailHash);
        stored.ToBase32().Should().Be(key.Secret);
        return stored;
    }

    private static async Task<(HttpStatusCode Status, ErrorCode? Code)> SendAsync(
        HttpClient client,
        string method,
        string path,
        string? body = null,
        string contentType = Json)
    {
        using var request = new HttpRequestMessage(HttpMethod.Parse(method), new Uri(path, UriKind.Relative));
        request.Content = body is null ? null : new StringContent(body, encoding: null, contentType);
        using var response = await client.SendAsync(request, TestContext.Current.CancellationToken);
        var problem = response.Content.Headers.ContentType?.MediaType == "application/problem+json"
            ? await response.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken)
            : null;
        return (response.StatusCode, problem?.Code);
    }

    [GeneratedRegex(@"\{[^}]+\}")]
    private static partial Regex Parameter();
}
