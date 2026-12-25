using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Additions;
using Decaps.Api.Members;
using Decaps.Api.Reviews;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class ContributorEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private HttpClient _admin = new();
    private HttpClient _lucas = new();
    private string _username = string.Empty;

    public async ValueTask InitializeAsync()
    {
        _admin = await api.CreateAdminClientAsync();
        _lucas = await api.CreateMemberClientAsync();
        _username = (await ReadProfileAsync()).Username;
    }

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_what_a_member_added_from_the_latest()
    {
        await AddAsync("Canular Cerise");
        await DecideAsync("rejection");
        await AddAsync("Pipeau");
        await DecideAsync("approval");
        await AddAsync("Postiche Soleil");

        var additions = await ReadAsync();

        additions.Username.Should().Be(_username);
        additions.AddedCount.Should().Be(3);
        additions.RejectedCount.Should().Be(1);
        additions.BadgeColor.Should().Be(BadgeColor.Amber);
        additions.BlockedAt.Should().BeNull();
        additions.Latest.Select(addition => (addition.BeerName, addition.Status)).Should().Equal(
            ("Postiche Soleil", ReviewStatus.ToCheck),
            ("Pipeau", ReviewStatus.Approved),
            ("Canular Cerise", ReviewStatus.Rejected));
        additions.Latest.Select(addition => addition.BeerId is null).Should().Equal(false, false, true);
    }

    [Fact]
    public async Task Tells_a_member_what_became_of_their_own_additions()
    {
        using var manon = await api.CreateMemberClientAsync();
        await AddAsync("Canular Cerise");
        await DecideAsync("rejection");
        await AddAsync(name: null, PostgresApiFixture.Blonde);
        await AddAsync("Postiche Soleil");

        var additions = await ReadOwnAsync(_lucas);

        additions.Select(addition => (addition.BeerName, addition.IsNewBeer, addition.Status)).Should().Equal(
            ("Postiche Soleil", true, ReviewStatus.ToCheck),
            ("La Factice Blonde", false, ReviewStatus.ToCheck),
            ("Canular Cerise", true, ReviewStatus.Rejected));
        additions.Select(addition => addition.BeerId is null).Should().Equal(false, false, true);
        (await ReadOwnAsync(manon)).Should().BeEmpty();
    }

    [Fact]
    public async Task Shows_the_photo_of_an_addition_until_it_is_erased()
    {
        await AddAsync("Canular Cerise");
        var latest = (await ReadAsync()).Latest.Should().ContainSingle().Subject;

        using var photo = await _admin.GetAsync(
            new Uri(latest.Photo!, UriKind.Relative),
            TestContext.Current.CancellationToken);
        await api.InDatabaseAsync(context => context.Additions.ExecuteUpdateAsync(
            change => change.SetProperty(addition => addition.Photo, (PhotoName?)null),
            TestContext.Current.CancellationToken));

        latest.Id.Should().NotBeEmpty();
        photo.StatusCode.Should().Be(HttpStatusCode.OK);
        (await ReadAsync()).Latest.Should().ContainSingle().Which.Photo.Should().BeNull();
    }

    [Fact]
    public async Task Names_the_beer_of_a_code_that_was_linked_to_it()
    {
        await AddAsync(name: null, PostgresApiFixture.Blonde);

        (await ReadAsync()).Latest.Should().ContainSingle().Which.BeerName.Should().Be("La Factice Blonde");
    }

    [Fact]
    public async Task Refuses_the_additions_of_a_member_until_the_admin_unblocks_them()
    {
        (await ReadProfileAsync()).AdditionsBlocked.Should().BeFalse();

        (await BlockAsync(HttpMethod.Put)).Should().Be(HttpStatusCode.NoContent);
        var since = (await ReadAsync()).BlockedAt;
        (await BlockAsync(HttpMethod.Put)).Should().Be(HttpStatusCode.NoContent);

        since.Should().BeCloseTo(TimeProvider.System.GetUtcNow(), TimeSpan.FromMinutes(1));
        (await ReadAsync()).BlockedAt.Should().Be(since);
        (await ReadProfileAsync()).AdditionsBlocked.Should().BeTrue();
        (await AddAsync("Canular Cerise")).Should().Be(HttpStatusCode.Forbidden);

        (await BlockAsync(HttpMethod.Delete)).Should().Be(HttpStatusCode.NoContent);
        (await AddAsync("Canular Cerise")).Should().Be(HttpStatusCode.OK);
        (await ReadProfileAsync()).AdditionsBlocked.Should().BeFalse();
    }

    [Theory]
    [InlineData("Nobody")]
    [InlineData("%20")]
    public async Task Says_when_the_member_does_not_exist(string username)
    {
        using var additions = await _admin.GetAsync(
            new Uri($"/admin/members/{username}/additions", UriKind.Relative),
            TestContext.Current.CancellationToken);

        additions.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await BlockAsync(HttpMethod.Put, username)).Should().Be(HttpStatusCode.NotFound);
        (await BlockAsync(HttpMethod.Delete, username)).Should().Be(HttpStatusCode.NotFound);
    }

    private async Task<HttpStatusCode> AddAsync(string? name, BeerId? beer = null)
    {
        using var content = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), SampleCodes.Next().Value, name, beer?.Value));
        using var response = await _lucas.PostAsync(
            new Uri("/codes", UriKind.Relative),
            content,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task DecideAsync(string decision)
    {
        var reviews = await _admin.GetFromJsonAsync<ReviewsResponse>(
            new Uri("/admin/reviews", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        var addition = reviews!.Additions.Single(candidate => candidate.Member == _username);
        using var response = await _admin.PutAsync(
            new Uri($"/admin/additions/{addition.Id}/{decision}", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task<HttpStatusCode> BlockAsync(HttpMethod method, string? username = null)
    {
        using var request = new HttpRequestMessage(
            method,
            new Uri($"/admin/members/{username ?? _username}/addition-block", UriKind.Relative));
        using var response = await _admin.SendAsync(request, TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task<MemberAdditionsResponse> ReadAsync() =>
        await _admin.GetFromJsonAsync<MemberAdditionsResponse>(
            new Uri($"/admin/members/{_username}/additions", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken)
        ?? throw new InvalidOperationException("The member has no page.");

    private static async Task<IReadOnlyList<OwnAdditionResponse>> ReadOwnAsync(HttpClient member) =>
        await member.GetFromJsonAsync<IReadOnlyList<OwnAdditionResponse>>(
            new Uri("/me/additions", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken)
        ?? throw new InvalidOperationException("The member has no list.");

    private async Task<ProfileResponse> ReadProfileAsync() =>
        await _lucas.GetFromJsonAsync<ProfileResponse>(
            new Uri("/me", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken)
        ?? throw new InvalidOperationException("The profile is empty.");
}
