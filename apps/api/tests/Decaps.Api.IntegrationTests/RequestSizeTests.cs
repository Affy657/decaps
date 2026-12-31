using System.Net;
using System.Text;
using AwesomeAssertions;
using Decaps.Api.Photos;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

public sealed class RequestSizeTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const int OneMegabyte = 1024 * 1024;
    private const int NearlyTheHeaviest = Photo.MaximumWeight - 1024;

    [Fact]
    public async Task Refuses_a_request_heavier_than_its_route_needs()
    {
        using var member = await api.CreateMemberClientAsync();
        await using var server = api.StartOnTheNetwork();
        using var client = server.CreateClient();
        client.DefaultRequestHeaders.Add("Cookie", member.DefaultRequestHeaders.GetValues("Cookie"));

        (await SendTextAsync(client, OneMegabyte + 1)).Should().Be(HttpStatusCode.RequestEntityTooLarge);
        (await SendTextAsync(client, OneMegabyte)).Should().Be(HttpStatusCode.BadRequest);
        (await SendPhotoAsync(client, OneMegabyte + 1)).Should().Be(HttpStatusCode.OK);
        (await SendPhotoAsync(client, SentPhotos.MaximumWeight)).Should().Be(HttpStatusCode.BadRequest);
        (await SendPhotoAsync(client, NearlyTheHeaviest, NearlyTheHeaviest)).Should().Be(HttpStatusCode.OK);
        (await SendPhotoAsync(client, NearlyTheHeaviest, SentPhotos.MaximumWeight)).Should().Be(HttpStatusCode.BadRequest);
    }

    private static async Task<HttpStatusCode> SendTextAsync(HttpClient client, int weight)
    {
        using var body = new StringContent(new string(' ', weight), Encoding.UTF8, "application/json");
        using var answer = await client.PostAsync(
            new Uri("/auth/codes", UriKind.Relative),
            body,
            TestContext.Current.CancellationToken);
        return answer.StatusCode;
    }

    private static async Task<HttpStatusCode> SendPhotoAsync(HttpClient client, int weight, int? backWeight = null)
    {
        using var form = SampleForms.ContentOf(SampleForms.Addition(
            Guid.CreateVersion7(),
            SampleCodes.Next().Value,
            "Canular Cerise",
            photo: SamplePhotos.Jpeg(1200, 1600, weight),
            backPhoto: backWeight is { } back ? SamplePhotos.Jpeg(900, 1600, back) : null));
        using var answer = await client.PostAsync(
            new Uri("/codes", UriKind.Relative),
            form,
            TestContext.Current.CancellationToken);
        return answer.StatusCode;
    }
}
