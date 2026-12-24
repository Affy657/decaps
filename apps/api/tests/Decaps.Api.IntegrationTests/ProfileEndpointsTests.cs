using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Api.Members;
using Decaps.Domain.Members;

namespace Decaps.Api.IntegrationTests;

public sealed class ProfileEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    private HttpClient _adrien = new();

    private string Adrien => $"Adrien{_suffix}";

    public async ValueTask InitializeAsync() => _adrien = await api.CreateMemberClientAsync(name: Adrien);

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_the_new_profile_to_the_others()
    {
        var renamed = $"Éloi{_suffix}";
        using var lucas = await api.CreateMemberClientAsync();

        var edited = await EditAsync(new
        {
            username = renamed,
            badgeColor = "green",
            language = "english",
            description = " Ambers first. ",
        });

        var expected = new { Username = renamed, BadgeColor = BadgeColor.Green, Description = "Ambers first." };
        edited.Should().BeEquivalentTo(expected);
        edited.Language.Should().Be(MemberLanguage.English);
        (await ReadAsync<MemberProfileResponse>(lucas, $"/members/{renamed}")).Should().BeEquivalentTo(expected);
    }

    [Fact]
    public async Task Changes_only_what_is_sent()
    {
        await EditAsync(new { description = "Ambers first." });

        await EditAsync(new { badgeColor = "green" });

        (await ReadAsync<ProfileResponse>(_adrien, "/me")).Should().BeEquivalentTo(
            new { Username = Adrien, BadgeColor = BadgeColor.Green, Description = "Ambers first." });
        (await EditAsync(new { description = string.Empty })).Description.Should().BeEmpty();
    }

    [Fact]
    public async Task Lets_a_member_change_the_case_of_their_own_username() =>
        (await EditAsync(new { username = Adrien.ToUpperInvariant() })).Username.Should().Be(Adrien.ToUpperInvariant());

    [Fact]
    public async Task Says_when_someone_else_has_the_username()
    {
        var taken = $"Éluc{_suffix}";
        using var lucas = await api.CreateMemberClientAsync(name: taken);

        await ShouldRefuseAsync(new { username = $"ELUC{_suffix}" }, HttpStatusCode.Conflict, ErrorCode.UsernameTaken);
        await ShouldRefuseAsync(new { username = "privacy" }, HttpStatusCode.Conflict, ErrorCode.UsernameTaken);
    }

    [Fact]
    public async Task Refuses_a_username_or_a_description_that_cannot_be_shown()
    {
        await ShouldRefuseAsync(new { username = "a b" }, HttpStatusCode.BadRequest, ErrorCode.InvalidUsername);
        await ShouldRefuseAsync(
            new { description = new string('a', ProfileDescription.MaximumLength + 1) },
            HttpStatusCode.BadRequest,
            ErrorCode.InvalidDescription);
    }

    private static async Task<T> ReadAsync<T>(HttpClient reader, string path) =>
        (await reader.GetFromJsonAsync<T>(
            new Uri(path, UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;

    private async Task<ProfileResponse> EditAsync(object changes)
    {
        using var response = await SendAsync(changes);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        return (await response.Content.ReadFromJsonAsync<ProfileResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;
    }

    private async Task ShouldRefuseAsync(object changes, HttpStatusCode status, ErrorCode code)
    {
        using var response = await SendAsync(changes);
        response.StatusCode.Should().Be(status);
        (await response.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken))!
            .Code.Should().Be(code);
        (await ReadAsync<ProfileResponse>(_adrien, "/me")).Username.Should().Be(Adrien);
    }

    private Task<HttpResponseMessage> SendAsync(object changes) => _adrien.PatchAsJsonAsync(
        new Uri("/me", UriKind.Relative),
        changes,
        TestContext.Current.CancellationToken);
}
