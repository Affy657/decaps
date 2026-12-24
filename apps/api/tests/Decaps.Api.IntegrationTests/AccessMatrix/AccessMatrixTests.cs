using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text.RegularExpressions;
using AwesomeAssertions;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests.AccessMatrix;

public sealed partial class AccessMatrixTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string AnyMethod = "ANY";
    private const string Allowed = "yes";
    private const string Visitor = "Visitor";
    private const string Author = "Author";

    private static readonly HttpMethod[] EveryMethod =
        [HttpMethod.Get, HttpMethod.Post, HttpMethod.Put, HttpMethod.Patch, HttpMethod.Delete];

    private static readonly Dictionary<string, string> ParameterValues = new(StringComparer.Ordinal)
    {
        ["beer"] = PostgresApiFixture.Blonde.Value.ToString(),
        ["documentName"] = "v1",
        ["format"] = "can50",
        ["gtin"] = PostgresApiFixture.KnownCode,
    };

    private static readonly HashSet<string> Redirections =
        new(StringComparer.Ordinal) { "GET /auth/google", "GET /auth/google/return" };

    private static readonly Dictionary<string, string> Queries = new(StringComparer.Ordinal)
    {
        ["GET /auth/google"] = $"?screen={ScreenHash.Of("key").Value}",
    };

    private static readonly Dictionary<string, object> Bodies = new(StringComparer.Ordinal)
    {
        ["POST /me"] = new { username = "Newcomer", badgeColor = "green", language = "french", adultConfirmed = true },
        ["PUT /me/collection/{beer}/rating"] = new { rating = 4.5 },
        ["POST /me/scans"] = new { scanId = Guid.CreateVersion7(), gtin = PostgresApiFixture.CanCode, format = (string?)null },
    };

    public static TheoryData<string, string, string> Cells
    {
        get
        {
            var cells = new TheoryData<string, string, string>();
            foreach (var row in ReadMatrix())
            {
                foreach (var (person, answer) in row.Answers)
                {
                    cells.Add(row.Route, person, answer);
                }
            }

            return cells;
        }
    }

    [Fact]
    public void Describes_every_route_of_the_api_and_no_other()
    {
        using var scope = api.CreateScope();
        var served = scope.ServiceProvider.GetRequiredService<EndpointDataSource>()
            .Endpoints.OfType<RouteEndpoint>()
            .SelectMany(RoutesOf);

        ReadMatrix().Select(row => row.Route).Should().BeEquivalentTo(
            served,
            "each route has one row in docs/access-matrix.md, written before the route");
    }

    [Theory]
    [MemberData(nameof(Cells))]
    public async Task Answers_each_person_as_the_matrix_says(string route, string person, string answer)
    {
        using var client = await SignInAsync(person);
        var before = await api.ReadEveryRowAsync();
        foreach (var (method, path) in RequestsFor(route))
        {
            using var request = new HttpRequestMessage(method, path);
            request.Content = await BodyForAsync(route) is { } body ? JsonContent.Create(body) : null;
            using var response = await client.SendAsync(request, TestContext.Current.CancellationToken);

            AnswerOf(route, response).Should().Be(
                answer,
                "docs/access-matrix.md says so for {0} on {1}, called with {2}",
                person,
                route,
                method);
        }

        if (answer != Allowed)
        {
            (await api.ReadEveryRowAsync()).Should().Be(before, "a refusal changes nothing");
        }
    }

    private async Task<object?> BodyForAsync(string route)
    {
        var email = $"{Guid.CreateVersion7():N}@example.com";
        var request = new { email, language = "french", invitation = PostgresApiFixture.Invitation };
        switch (route)
        {
            case "POST /auth/codes":
                return request;
            case "POST /auth/sessions":
                using (var client = api.CreateClient())
                using (await client.PostAsJsonAsync(
                    new Uri("/auth/codes", UriKind.Relative),
                    request,
                    TestContext.Current.CancellationToken))
                {
                    return new { email, code = api.Codes.For(email) };
                }

            case "POST /auth/google/sessions":
                return await ReceiveFromGoogleAsync();
            default:
                return Bodies.GetValueOrDefault(route);
        }
    }

    private async Task<object> ReceiveFromGoogleAsync()
    {
        const string screenKey = "key";
        var code = ReturnCode.Generate();
        var received = GoogleReturn.ReceiveAt(
            TimeProvider.System.GetUtcNow(),
            new EmailHash(code.Value),
            ScreenHash.Of(screenKey),
            code);
        await api.InDatabaseAsync(context =>
        {
            context.Add(received);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return new { code = code.Value, screenKey, invitation = PostgresApiFixture.Invitation };
    }

    private Task<HttpClient> SignInAsync(string person) => person switch
    {
        Visitor => Task.FromResult(api.CreateClient()),
        Author => api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde),
        _ => api.CreateMemberClientAsync(),
    };

    private static IReadOnlyList<AccessMatrixRow> ReadMatrix() =>
        AccessMatrixDocument.Parse(File.ReadLines(Path.Combine(AppContext.BaseDirectory, "access-matrix.md")));

    private static IEnumerable<string> RoutesOf(RouteEndpoint endpoint)
    {
        var path = $"/{endpoint.RoutePattern.RawText?.TrimStart('/')}";
        var methods = endpoint.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? [];
        return methods.DefaultIfEmpty(AnyMethod).Select(method => $"{method} {path}");
    }

    private static IEnumerable<(HttpMethod Method, Uri Path)> RequestsFor(string route)
    {
        var separator = route.IndexOf(' ', StringComparison.Ordinal);
        var method = route[..separator];
        var path = Parameter().Replace(route[(separator + 1)..], match => ParameterValues[match.Groups["name"].Value])
            + Queries.GetValueOrDefault(route);
        var methods = method == AnyMethod ? EveryMethod : [HttpMethod.Parse(method)];
        return methods.Select(verb => (verb, new Uri(path, UriKind.Relative)));
    }

    private static string AnswerOf(string route, HttpResponseMessage response) =>
        response.IsSuccessStatusCode || (Redirections.Contains(route) && response.StatusCode == HttpStatusCode.Redirect)
            ? Allowed
            : ((int)response.StatusCode).ToString(CultureInfo.InvariantCulture);

    [GeneratedRegex(@"\{(?<name>\w+)[^}]*\}")]
    private static partial Regex Parameter();
}
