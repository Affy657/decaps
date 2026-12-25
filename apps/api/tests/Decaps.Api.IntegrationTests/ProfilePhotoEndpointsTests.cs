using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Api.Members;
using Decaps.Application.Maintenance;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class ProfilePhotoEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly byte[] Portrait = SamplePhotos.Jpeg(480, 480);

    private readonly string _name = $"Adrien{Guid.CreateVersion7().ToString("N")[^8..]}";

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: _name);
        _lucas = await api.CreateMemberClientAsync();
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_the_photo_wherever_the_member_appears()
    {
        await FollowAsync();

        var photo = (await SendPhotoAsync(Portrait)).Photo;

        photo.Should().NotBeNull();
        (await _adrien.ReadAsync<ProfileResponse>("/me")).Photo.Should().Be(photo);
        (await _lucas.ReadAsync<MemberProfileResponse>($"/members/{_name}")).Photo.Should().Be(photo);
        (await _lucas.ReadAsync<MemberSummaryResponse[]>("/me/following")).Should().ContainSingle().Which.Photo.Should().Be(photo);
        (await _lucas.ReadAsync<FriendBeerResponse[]>("/me/feed")).Should().ContainSingle().Which.MemberPhoto.Should().Be(photo);
        (await _lucas.ReadAsync<PileResponse[]>("/me/leaderboard")).Select(pile => pile.Photo)
            .Should().BeEquivalentTo(photo, null);
    }

    [Fact]
    public async Task Shows_the_photo_to_members_only()
    {
        var photo = (await SendPhotoAsync(Portrait)).Photo!;
        using var visitor = api.CreateClient();

        using var shown = await GetAsync(_lucas, photo);
        using var refused = await GetAsync(visitor, photo);

        shown.Content.Headers.ContentType!.MediaType.Should().Be("image/jpeg");
        shown.Headers.CacheControl!.Private.Should().BeTrue();
        (await shown.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken)).Should().Equal(Portrait);
        refused.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Hides_the_former_photo_at_once_and_erases_it_at_night()
    {
        var former = (await SendPhotoAsync(Portrait)).Photo!;
        var current = (await SendPhotoAsync(SamplePhotos.Jpeg(400, 400))).Photo!;

        (await StatusOfAsync(former)).Should().Be(HttpStatusCode.NotFound);
        api.Photos.Photos.Should().Contain(photo => former.EndsWith(photo.Key.Value, StringComparison.Ordinal));
        await EraseAsync();

        api.Photos.Photos.Should().NotContain(photo => former.EndsWith(photo.Key.Value, StringComparison.Ordinal));
        (await StatusOfAsync(current)).Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Removes_the_photo()
    {
        var photo = (await SendPhotoAsync(Portrait)).Photo!;

        await RemoveAsync();
        await RemoveAsync();

        (await _adrien.ReadAsync<ProfileResponse>("/me")).Photo.Should().BeNull();
        (await StatusOfAsync(photo)).Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Erases_the_photo_of_a_member_who_left()
    {
        var photo = (await SendPhotoAsync(Portrait)).Photo!;
        Username.TryCreate(_name, out var username);
        await api.InDatabaseAsync(context => context.Members
            .Where(member => member.Username == username)
            .ExecuteDeleteAsync(TestContext.Current.CancellationToken));

        (await StatusOfAsync(photo)).Should().Be(HttpStatusCode.NotFound);
        await EraseAsync();

        api.Photos.Photos.Should().NotContain(kept => photo.EndsWith(kept.Key.Value, StringComparison.Ordinal));
    }

    [Fact]
    public async Task Erases_at_night_a_photo_that_nobody_ends_up_showing()
    {
        var lost = await AnnounceAsync(DateTimeOffset.UtcNow.AddHours(-1));
        var onItsWay = await AnnounceAsync(DateTimeOffset.UtcNow.AddMinutes(-59));

        await EraseAsync();

        api.Photos.Photos.Keys.Should().Contain(onItsWay).And.NotContain(lost);
    }

    [Fact]
    public async Task Keeps_one_photo_when_several_arrive_together()
    {
        await Task.WhenAll(Enumerable.Range(0, 6).Select(_ => SendPhotoAsync(Portrait)));

        (await StatusOfAsync((await _adrien.ReadAsync<ProfileResponse>("/me")).Photo!)).Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Refuses_a_photo_that_the_app_did_not_prepare()
    {
        foreach (var photo in new[] { SamplePhotos.Jpeg(1200, 1600), [.. "<svg></svg>"u8] })
        {
            using var response = await PutAsync(photo);

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
            (await response.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken))!
                .Code.Should().Be(ErrorCode.InvalidPhoto);
        }

        (await StatusOfAsync("/api/profile-photos/unknown")).Should().Be(HttpStatusCode.NotFound);
    }

    private static Task<HttpResponseMessage> GetAsync(HttpClient reader, string photo) =>
        reader.GetAsync(new Uri(photo, UriKind.Relative), TestContext.Current.CancellationToken);

    private async Task<HttpStatusCode> StatusOfAsync(string photo)
    {
        using var response = await GetAsync(_lucas, photo);
        return response.StatusCode;
    }

    private async Task<ProfileResponse> SendPhotoAsync(byte[] photo)
    {
        using var response = await PutAsync(photo);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        return (await response.Content.ReadFromJsonAsync<ProfileResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;
    }

    private async Task<HttpResponseMessage> PutAsync(byte[] photo)
    {
        using var form = SampleForms.ContentOf(SampleForms.ProfilePhoto(photo));
        return await _adrien.PutAsync(new Uri("/me/photo", UriKind.Relative), form, TestContext.Current.CancellationToken);
    }

    private async Task RemoveAsync()
    {
        using var response = await _adrien.DeleteAsync(
            new Uri("/me/photo", UriKind.Relative),
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task FollowAsync()
    {
        using var response = await _lucas.PutAsync(
            new Uri($"/me/following/{_name}", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task<PhotoName> AnnounceAsync(DateTimeOffset now)
    {
        var photo = api.Photos.Add(Portrait);
        using var scope = api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<IProfilePhotoStore>()
            .AnnounceAsync(photo, now, TestContext.Current.CancellationToken);
        return photo;
    }

    private async Task EraseAsync()
    {
        using var scope = api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<EraseExpired>().ExecuteAsync(TestContext.Current.CancellationToken);
    }
}
