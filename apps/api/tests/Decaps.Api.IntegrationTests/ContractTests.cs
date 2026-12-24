using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class ContractTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Promises_the_outcome_of_every_answer_to_a_scan()
    {
        using var client = api.CreateClient();
        using var contract = await client.GetFromJsonAsync<JsonDocument>(
            new Uri("/openapi/v1.json", UriKind.Relative),
            TestContext.Current.CancellationToken);

        var schemas = contract!.RootElement.GetProperty("components").GetProperty("schemas");
        var answers = schemas.GetProperty("ScanResponse").GetProperty("discriminator").GetProperty("mapping");
        answers.EnumerateObject().Should().HaveCount(6).And.OnlyContain(answer => IsOutcomeRequired(schemas, answer));
    }

    private static bool IsOutcomeRequired(JsonElement schemas, JsonProperty answer)
    {
        var schema = schemas.GetProperty(answer.Value.GetString()!.Split('/')[^1]);
        return schema.TryGetProperty("required", out var required)
            && required.EnumerateArray().Any(name => name.GetString() == "outcome");
    }
}
