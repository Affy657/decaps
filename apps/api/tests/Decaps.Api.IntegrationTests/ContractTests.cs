using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class ContractTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Promises_the_outcome_of_every_answer_to_a_scan()
    {
        using var contract = await ReadContractAsync();

        var schemas = SchemasOf(contract);
        var answers = schemas.GetProperty("ScanResponse").GetProperty("discriminator").GetProperty("mapping");
        answers.EnumerateObject().Should().HaveCount(10).And.OnlyContain(answer => IsOutcomeRequired(schemas, answer));
    }

    [Fact]
    public async Task Says_what_every_list_holds()
    {
        using var contract = await ReadContractAsync();

        SchemasOf(contract).EnumerateObject()
            .Where(schema => schema.Value.TryGetProperty("properties", out _))
            .SelectMany(schema => schema.Value.GetProperty("properties").EnumerateObject()
                .Where(property => IsListOfAnything(property.Value))
                .Select(property => $"{schema.Name}.{property.Name}"))
            .Should().BeEmpty();
    }

    [Fact]
    public async Task Names_the_formats_that_a_friend_has()
    {
        using var contract = await ReadContractAsync();

        SchemasOf(contract).GetProperty("FriendWithBeerResponse").GetProperty("properties").GetProperty("formats")
            .GetProperty("items").GetProperty("$ref").GetString()
            .Should().Be("#/components/schemas/BeerFormat");
    }

    private async Task<JsonDocument> ReadContractAsync()
    {
        using var client = api.CreateClient();
        return (await client.GetFromJsonAsync<JsonDocument>(
            new Uri("/openapi/v1.json", UriKind.Relative),
            TestContext.Current.CancellationToken))!;
    }

    private static JsonElement SchemasOf(JsonDocument contract) =>
        contract.RootElement.GetProperty("components").GetProperty("schemas");

    private static bool IsListOfAnything(JsonElement property) =>
        property.TryGetProperty("type", out var type)
        && type.ToString().Contains("array", StringComparison.Ordinal)
        && !property.TryGetProperty("items", out _);

    private static bool IsOutcomeRequired(JsonElement schemas, JsonProperty answer)
    {
        var schema = schemas.GetProperty(answer.Value.GetString()!.Split('/')[^1]);
        return schema.TryGetProperty("required", out var required)
            && required.EnumerateArray().Any(name => name.GetString() == "outcome");
    }
}
