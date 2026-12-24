using System.Globalization;
using System.Text.RegularExpressions;
using AwesomeAssertions;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests.AccessMatrix;

public sealed partial class AccessMatrixTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string AnyMethod = "ANY";
    private const string Allowed = "yes";

    private static readonly Dictionary<string, string> ParameterValues = new(StringComparer.Ordinal)
    {
        ["documentName"] = "v1",
        ["gtin"] = PostgresApiFixture.KnownCode,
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
        using var request = RequestFor(route);
        using var response = await api.CreateClient().SendAsync(request, TestContext.Current.CancellationToken);

        AnswerOf(response).Should().Be(answer, "docs/access-matrix.md says so for {0} on {1}", person, route);
    }

    private static IReadOnlyList<AccessMatrixRow> ReadMatrix() =>
        AccessMatrixDocument.Parse(File.ReadLines(Path.Combine(AppContext.BaseDirectory, "access-matrix.md")));

    private static IEnumerable<string> RoutesOf(RouteEndpoint endpoint)
    {
        var path = $"/{endpoint.RoutePattern.RawText?.TrimStart('/')}";
        var methods = endpoint.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? [];
        return methods.DefaultIfEmpty(AnyMethod).Select(method => $"{method} {path}");
    }

    private static HttpRequestMessage RequestFor(string route)
    {
        var (method, pattern) = route.Split(' ') is [var verb, var rest] ? (verb, rest) : throw new FormatException(route);
        var path = Parameter().Replace(pattern, match => ParameterValues[match.Groups["name"].Value]);
        return new HttpRequestMessage(
            method == AnyMethod ? HttpMethod.Get : HttpMethod.Parse(method),
            new Uri(path, UriKind.Relative));
    }

    private static string AnswerOf(HttpResponseMessage response) =>
        response.IsSuccessStatusCode
            ? Allowed
            : ((int)response.StatusCode).ToString(CultureInfo.InvariantCulture);

    [GeneratedRegex(@"\{(?<name>\w+)[^}]*\}")]
    private static partial Regex Parameter();
}
