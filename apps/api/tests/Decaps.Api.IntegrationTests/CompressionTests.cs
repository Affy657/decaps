using System.Net.Http.Headers;
using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class CompressionTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Theory]
    [InlineData("br")]
    [InlineData("gzip")]
    public async Task Compresses_what_a_member_reads(string encoding)
    {
        using var client = await api.CreateMemberClientAsync();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/me/collection");
        request.Headers.AcceptEncoding.Add(new StringWithQualityHeaderValue(encoding));

        using var response = await client.SendAsync(request, TestContext.Current.CancellationToken);

        response.Content.Headers.ContentEncoding.Should().Equal(encoding);
        response.Headers.CacheControl!.ToString().Should().Be("no-store");
    }

    [Fact]
    public async Task Leaves_an_answer_whole_for_whoever_cannot_read_it_compressed()
    {
        using var client = await api.CreateMemberClientAsync();

        using var response = await client.GetAsync("/me/collection", TestContext.Current.CancellationToken);

        response.Content.Headers.ContentEncoding.Should().BeEmpty();
    }
}
