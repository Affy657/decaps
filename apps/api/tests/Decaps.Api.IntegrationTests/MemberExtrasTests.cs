using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Api.Reviews;
using Decaps.Domain.Beers;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

public sealed class MemberExtrasTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string Citron = "Turbo Mouette Citron";

    private readonly string _lucasName = $"Lucas{Guid.CreateVersion7().ToString("N")[^8..]}";
    private readonly string _code = SampleCodes.Next().Value;

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();

    private string Shelf => $"/members/{_lucasName}/extras";

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync();
        _lucas = await api.CreateMemberClientAsync(name: _lucasName);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_the_cans_of_a_member_with_their_ratings()
    {
        await RateTheGullAsync(_lucas, rating: 3.5m);

        var gull = (await ReadShelfAsync()).Should().ContainSingle().Which;

        gull.Extra.Should().BeEquivalentTo(new { Name = "Turbo Mouette Original", Format = BeerFormat.SlimCan25 });
        gull.Rating.Should().Be(3.5m);
        (await CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Keeps_the_heart_of_the_member_out_of_the_shelf()
    {
        await RateTheGullAsync(_lucas, rating: 4);

        var gull = (await _adrien.ReadAsync<JsonElement[]>(Shelf)).Single();

        gull.EnumerateObject().Select(field => field.Name).Should().BeEquivalentTo("extra", "addedAt", "rating");
    }

    [Fact]
    public async Task Leaves_out_a_can_that_nobody_checked()
    {
        await SendAsync(_lucas);

        (await ReadShelfAsync()).Should().BeEmpty();
        (await CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Shows_an_unchecked_can_to_a_member_who_has_it_without_the_photo_of_the_other()
    {
        await SendAsync(_lucas);
        await SendAsync(_adrien);

        var can = (await ReadShelfAsync()).Should().ContainSingle().Which;

        can.Extra.Name.Should().Be(Citron);
        can.Extra.OwnPhoto.Should().BeNull();
        (await CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Shows_the_can_once_the_admin_approves_it()
    {
        await SendAsync(_lucas);
        await ApproveAsync();

        (await ReadShelfAsync()).Should().ContainSingle().Which.Extra.Name.Should().Be(Citron);
        (await CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Does_not_know_the_shelf_of_nobody()
    {
        using var response = await _adrien.GetAsync(
            Relative("/members/nobody/extras"),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        var problem = await response.Content.ReadFromJsonAsync<ApiProblem>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        problem!.Code.Should().Be(ErrorCode.UnknownMember);
    }

    private static Uri Relative(string path) => new(path, UriKind.Relative);

    private static async Task RateTheGullAsync(HttpClient member, decimal rating)
    {
        using var response = await member.PutAsJsonAsync(
            Relative($"/me/extras/{PostgresApiFixture.Gull.Value}"),
            new { rating, liked = true },
            TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();
    }

    private async Task SendAsync(HttpClient member)
    {
        using var form = SampleForms.ContentOf(SampleForms.Extra(_code, Citron));
        using var response = await member.PostAsync(
            Relative("/me/extras"),
            form,
            TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();
    }

    private async Task ApproveAsync()
    {
        using var admin = await api.CreateAdminClientAsync();
        var waiting = (await admin.ReadAsync<ReviewsResponse>("/admin/reviews"))
            .Extras.Single(candidate => candidate.Gtin == _code);
        using var response = await admin.PutAsJsonAsync(
            Relative($"/admin/extra-additions/{waiting.Id}/approval"),
            new { name = Citron, format = "slimCan25" },
            TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();
    }

    private Task<MemberExtraResponse[]> ReadShelfAsync() => _adrien.ReadAsync<MemberExtraResponse[]>(Shelf);

    private async Task<int> CountAsync() =>
        (await _adrien.ReadAsync<MemberProfileResponse>($"/members/{_lucasName}")).ExtraCount;
}
