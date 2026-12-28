using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;

namespace Decaps.Api.IntegrationTests;

public sealed class TooManyCallsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const int MostAttempts = 2_000;

    private static readonly Uri Me = new("/me", UriKind.Relative);

    [Fact]
    public async Task Tells_a_phone_that_calls_in_a_loop_to_wait_before_asking_who_it_is()
    {
        using var client = api.CreateClientWithSession("a-phone-that-calls-in-a-loop");
        using var refusal = await CallUntilRefusedAsync(client);

        refusal.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        refusal.Headers.RetryAfter!.Delta.Should().BePositive().And.BeLessThan(TimeSpan.FromSeconds(5));
        refusal.Headers.CacheControl!.NoStore.Should().BeTrue();
        var problem = await refusal.Content.ReadFromJsonAsync<ApiProblem>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        problem!.Code.Should().Be(ErrorCode.TooManyCalls);
    }

    private static async Task<HttpResponseMessage> CallUntilRefusedAsync(HttpClient client)
    {
        for (var attempt = 0; attempt < MostAttempts; attempt++)
        {
            var answer = await client.GetAsync(Me, TestContext.Current.CancellationToken);
            if (answer.StatusCode != HttpStatusCode.Unauthorized)
            {
                return answer;
            }

            answer.Dispose();
        }

        throw new InvalidOperationException($"{MostAttempts} calls in a row all asked who was calling.");
    }
}
