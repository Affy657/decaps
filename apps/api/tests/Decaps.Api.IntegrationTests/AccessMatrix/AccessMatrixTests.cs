using System.Buffers.Text;
using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text.RegularExpressions;
using AwesomeAssertions;
using Decaps.Api.Friends;
using Decaps.Api.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests.AccessMatrix;

public sealed partial class AccessMatrixTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string AnyMethod = "ANY";
    private const string Allowed = "yes";
    private const string Visitor = "Visitor";
    private const string Suspended = "Suspended";
    private const string Author = "Author";
    private const string Admin = "Admin";
    private const string AdminRoutes = " /admin/";
    private const string RecipientsRoute = "POST /me/collection/{beer}/recipients";
    private const string CheerRoutes = "/collection/{beer}/cheer";
    private const string BlockRoutes = "/me/blocked-members/";
    private const string PickedFormatRoute = "PUT /codes/{gtin}/format";

    private static readonly HttpMethod[] EveryMethod =
        [HttpMethod.Get, HttpMethod.Post, HttpMethod.Put, HttpMethod.Patch, HttpMethod.Delete];

    private static readonly Dictionary<string, string> ParameterValues = new(StringComparer.Ordinal)
    {
        ["documentName"] = "v1",
        ["extra"] = PostgresApiFixture.Gull.Value.ToString(),
        ["format"] = "can50",
        ["size"] = "small",
        ["username"] = PostgresApiFixture.KnownMember,
    };

    private static readonly HashSet<string> Redirections =
        new(StringComparer.Ordinal) { "GET /auth/google", "GET /auth/google/return" };

    private static readonly Dictionary<string, string> Queries = new(StringComparer.Ordinal)
    {
        ["GET /auth/google"] = $"?screen={ScreenHash.Of("key").Value}",
    };

    private static readonly Dictionary<string, object> Bodies = new(StringComparer.Ordinal)
    {
        ["POST /codes"] = SampleForms.Addition(Guid.CreateVersion7(), "02000000000930", name: "Canular Cerise"),
        ["POST /me"] = new { username = "Newcomer", badgeColor = "green", language = "french", adultConfirmed = true },
        ["PATCH /me"] = new { description = "Ambers first." },
        ["PUT /me/photo"] = SampleForms.SinglePhoto(SamplePhotos.Jpeg(480, 480)),
        ["PUT /me/device"] = new
        {
            address = "https://web.push.apple.com/device",
            publicKey = Base64Url.EncodeToString([4, .. new byte[64]]),
            secret = Base64Url.EncodeToString(new byte[16]),
        },
        ["PUT /me/notifications/muted"] = new { kinds = new[] { "cheerReceived" } },
        ["PUT /me/notifications/seen"] = new { until = "2026-12-30T12:00:00Z" },
        ["POST /me/extras"] = SampleForms.Extra(SampleCodes.Next().Value, "Turbo Mouette Citron"),
        ["PUT /me/extras/{extra}"] = new { rating = 4.5, liked = true },
        ["PUT /me/favorites"] = new { beers = new[] { PostgresApiFixture.Blonde.Value } },
        ["PUT /me/collection/{beer}/formats/{format}/photo"] = SampleForms.SinglePhoto(SamplePhotos.Jpeg(1200, 1600)),
        ["PUT /me/collection/{beer}/rating"] = new { rating = 4.5 },
        ["PUT /me/collection/{beer}/taste"] = new { bitter = 4 },
        ["POST /admin/assistant/authorizations"] = SampleAssistant.Request,
        ["POST /admin/notifications/trial"] = new { kind = "newFollower" },
        ["PUT /admin/beers/{beer}"] = new
        {
            name = "Postiche Soleil",
            brand = "Postiche",
            variant = "Soleil",
            style = (string?)null,
            color = "blonde",
            alcoholByVolume = 5,
        },
        ["PUT /admin/beers/{beer}/formats/{format}/photo"] = SampleForms.CatalogPhoto(
            SamplePhotos.ExtendedWebp(120, 320),
            SamplePhotos.ExtendedWebp(360, 960)),
        ["PUT /admin/extras/{extra}/photo"] = SampleForms.CatalogPhoto(
            SamplePhotos.ExtendedWebp(120, 320),
            SamplePhotos.ExtendedWebp(360, 960)),
        ["PUT /admin/extra-additions/{extraAddition}/approval"] = new { name = "Turbo Mouette", format = "slimCan25" },
        ["PUT /admin/beers/{beer}/info"] = new { story = new { french = "Née d'une blague.", english = "Born as a joke." } },
        ["PUT /admin/breweries/{brewery}"] = new { name = "Brasserie Postiche", country = "be" },
        ["PUT /admin/codes/{gtin}"] = new
        {
            beer = PostgresApiFixture.Blonde.Value,
            isPack = false,
            format = (string?)null,
            volumeCentiliters = (decimal?)null,
        },
        ["PUT /admin/codes/{gtin}/replacement"] = new { gtin = "02000000000947" },
        ["PUT /admin/codes/{gtin}/beer"] = new { beer = PostgresApiFixture.Blonde.Value },
        ["POST /admin/beers"] = new
        {
            id = Guid.CreateVersion7(),
            beer = new
            {
                name = "Postiche Lune",
                brand = "Postiche",
                variant = "Lune",
                style = (string?)null,
                color = "brown",
                alcoholByVolume = (decimal?)null,
            },
        },
        [PickedFormatRoute] = new { format = "can33" },
        ["POST /codes/{gtin}/claims"] = new { beerId = PostgresApiFixture.Blonde.Value },
        ["POST /beers/{beer}/change-requests"] = new
        {
            corrections = new[] { new { field = "color", value = "amber" } },
        },
        ["PUT /admin/change-requests/{changeRequest}/approval"] = new { fields = new[] { "color" } },
        ["POST /members/{username}/reports"] = new { subject = "username" },
        ["PUT /admin/members/{username}/strikes/{strike}"] = new { reason = "fakeBeer" },
        ["POST /me/feedback"] = new { kind = "idea", text = "Sort by brand." },
        ["POST /me/scans"] = new { scanId = Guid.CreateVersion7(), gtin = PostgresApiFixture.CanCode, format = (string?)null },
    };

    private readonly StrikeId _received = new(Guid.CreateVersion7());
    private readonly StrikeId _given = new(Guid.CreateVersion7());
    private readonly string _oneOff = $"OneOff{Guid.CreateVersion7().ToString("N")[^8..]}";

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
        using var client = await SignInAsync(person);
        var (beer, code) = route.Contains(AdminRoutes, StringComparison.Ordinal)
            ? await AddEntryAsync()
            : (PostgresApiFixture.Blonde, await CodeForAsync(route, person, client));
        var photo = await api.PhotographAsync(PostgresApiFixture.Blonde);
        var contribution = await AddContributionAsync(route, beer, person, client);
        await GiveBeerToFriendAsync(route);
        var follower = route == RecipientsRoute ? await AddMemberWithoutBeerAsync() : PostgresApiFixture.KnownMember;
        if (person != Visitor)
        {
            await api.FollowAsync(follower, (await client.ReadAsync<ProfileResponse>("/me")).Username);
        }

        var before = await api.ReadEveryRowAsync();
        foreach (var (method, path) in RequestsFor(route, beer, code, photo, contribution))
        {
            using var request = new HttpRequestMessage(method, path);
            request.Content = await BodyForAsync(route, beer, follower, client) is { } body ? ContentOf(body) : null;
            using var response = await client.SendAsync(request, TestContext.Current.CancellationToken);

            AnswerOf(route, response).Should().Be(
                answer,
                "docs/access-matrix.md says so for {0} on {1}, called with {2}",
                person,
                route,
                method);
        }

        if (answer != Allowed)
        {
            (await api.ReadEveryRowAsync()).Should().Be(before, "a refusal changes nothing");
        }
    }

    private async Task<(BeerId Beer, string Code)> AddEntryAsync()
    {
        var beer = await api.AddBeerAsync();
        return (beer, (await api.AddCodeAsync(beer)).Value);
    }

    private async Task<string> AddMemberWithoutBeerAsync()
    {
        using var member = await api.CreateMemberClientAsync();
        return (await member.ReadAsync<ProfileResponse>("/me")).Username;
    }

    private async Task GiveBeerToFriendAsync(string route)
    {
        if (!route.EndsWith(CheerRoutes, StringComparison.Ordinal))
        {
            return;
        }

        Username.TryCreate(PostgresApiFixture.KnownMember, out var friend);
        var isGiven = await api.InDatabaseAsync(context => context.CollectedBeers.AnyAsync(
            collected => context.Members.Any(member => member.Id == collected.MemberId && member.Username == friend),
            TestContext.Current.CancellationToken));
        if (!isGiven)
        {
            await api.CollectAsync(PostgresApiFixture.KnownMember, [PostgresApiFixture.Blonde]);
        }
    }

    private async Task<string> CodeForAsync(string route, string person, HttpClient client)
    {
        if (route != PickedFormatRoute)
        {
            return PostgresApiFixture.CanCode;
        }

        var code = await api.AddCodeAsync(PostgresApiFixture.Blonde);
        using var other = await api.CreateMemberClientAsync();
        using var picked = await (person == Author ? client : other).PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code.Value, format = "can50" },
            TestContext.Current.CancellationToken);
        picked.EnsureSuccessStatusCode();
        return code.Value;
    }

    private async Task<object?> BodyForAsync(string route, BeerId beer, string follower, HttpClient caller)
    {
        var email = $"{Guid.CreateVersion7():N}@example.com";
        var request = new { email, language = "french", invitation = PostgresApiFixture.Invitation };
        switch (route)
        {
            case "POST /auth/codes":
                return request;
            case "POST /auth/sessions":
                using (var client = api.CreateClient())
                using (await client.PostAsJsonAsync(
                    new Uri("/auth/codes", UriKind.Relative),
                    request,
                    TestContext.Current.CancellationToken))
                {
                    return new { email, code = api.Codes.For(email) };
                }

            case "POST /assistant/tokens":
                return new FormUrlEncodedContent(SampleAssistant.FormOf(await api.ApproveAssistantAsync()));

            case "POST /auth/google/sessions":
                return await ReceiveFromGoogleAsync();

            case "POST /auth/passkeys/sessions":
                using (var member = await api.CreateMemberClientAsync())
                using (var authenticator = new FakeAuthenticator())
                {
                    await authenticator.RegisterAsync(member);
                    return await authenticator.SignInAsync(member);
                }

            case "POST /me/passkeys":
                using (var authenticator = new FakeAuthenticator())
                {
                    return await authenticator.CreateAsync(caller);
                }

            case RecipientsRoute:
                return new { recipients = new[] { follower }, word = "loved" };

            case "POST /admin/beers/merge":
                return new { kept = PostgresApiFixture.Blonde.Value, duplicate = beer.Value };

            case "PUT /admin/second-check/key" or "POST /admin/second-check/proofs":
                return new { code = PostgresApiFixture.AdminAppCode };

            default:
                return Bodies.GetValueOrDefault(route);
        }
    }

    private async Task<object> ReceiveFromGoogleAsync()
    {
        const string screenKey = "key";
        var code = ReturnCode.Generate();
        var received = GoogleReturn.ReceiveAt(
            TimeProvider.System.GetUtcNow(),
            new EmailHash(code.Value),
            ScreenHash.Of(screenKey),
            code);
        await api.InDatabaseAsync(context =>
        {
            context.Add(received);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return new { code = code.Value, screenKey, invitation = PostgresApiFixture.Invitation };
    }

    private async Task<Guid> AddContributionAsync(
        string route,
        BeerId beer,
        string person,
        HttpClient client) => Parameter().Match(route).Groups["name"].Value switch
        {
            "addition" => (await api.AddAdditionAsync(beer)).Value,
            "extraAddition" => (await api.AddExtraAsync()).Value,
            "claim" => (await api.AddClaimAsync(beer)).Value,
            "profilePhoto" => await api.AddProfilePhotoAsync(),
            "changeRequest" => (await api.AddChangeRequestAsync(beer)).Value,
            "report" => (await api.AddReportAsync()).Value,
            "brewery" => (await api.AddBreweryAsync()).Value,
            "fact" => (await api.FillAsync(beer)).Value,
            "feedback" => (await api.AddFeedbackAsync()).Value,
            "strike" => _received.Value,
            "passkey" when person == Author => await AddPasskeyAsync(client),
            "session" when person == Author => (await client.ReadAsync<OwnSessionResponse[]>("/me/sessions"))[0].Id,
            "username" when IsAboutOneOff(route) => await AddOneOffMemberAsync(),
            _ => Guid.Empty,
        };

    private static async Task<Guid> AddPasskeyAsync(HttpClient client)
    {
        using var authenticator = new FakeAuthenticator();
        await authenticator.RegisterAsync(client);
        return (await client.ReadAsync<PasskeyResponse[]>("/me/passkeys"))[0].Id;
    }

    private static bool IsAboutOneOff(string route) =>
        route.Contains("{strike}", StringComparison.Ordinal) || route.Contains(BlockRoutes, StringComparison.Ordinal);

    private async Task<Guid> AddOneOffMemberAsync()
    {
        using var member = await api.CreateMemberClientAsync(name: _oneOff, struck: _given);
        return _given.Value;
    }

    private Task<HttpClient> SignInAsync(string person) => person switch
    {
        Visitor => Task.FromResult(api.CreateClient()),
        Admin => api.CreateAdminClientAsync(),
        Author or Suspended => api.CreateMemberClientAsync(
            collected: PostgresApiFixture.Blonde,
            photographed: PostgresApiFixture.Blonde,
            extra: PostgresApiFixture.Gull,
            struck: _received,
            isSuspended: person == Suspended),
        _ => api.CreateMemberClientAsync(),
    };

    private static HttpContent ContentOf(object body) => body switch
    {
        HttpContent content => content,
        IReadOnlyDictionary<string, object> form => SampleForms.ContentOf(form),
        _ => JsonContent.Create(body),
    };

    private static IReadOnlyList<AccessMatrixRow> ReadMatrix() =>
        AccessMatrixDocument.Parse(File.ReadLines(Path.Combine(AppContext.BaseDirectory, "access-matrix.md")));

    private static IEnumerable<string> RoutesOf(RouteEndpoint endpoint)
    {
        var path = $"/{endpoint.RoutePattern.RawText?.TrimStart('/')}";
        var methods = endpoint.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? [];
        return methods.DefaultIfEmpty(AnyMethod).Select(method => $"{method} {path}");
    }

    private IEnumerable<(HttpMethod Method, Uri Path)> RequestsFor(
        string route,
        BeerId beer,
        string code,
        PhotoName photo,
        Guid contribution)
    {
        var separator = route.IndexOf(' ', StringComparison.Ordinal);
        var method = route[..separator];
        var path = Parameter().Replace(route[(separator + 1)..], match =>
            match.Groups["name"].Value switch
            {
                "beer" => beer.Value.ToString(),
                "gtin" => code,
                "photo" => photo.Value,
                "addition" or "extraAddition" or "brewery" or "claim" or "changeRequest" or "report" or "fact" or "feedback" or "strike" or "session" or "passkey" => contribution.ToString(),
                "profilePhoto" or "logo" => contribution.ToString("N"),
                "username" when IsAboutOneOff(route) => _oneOff,
                var name => ParameterValues[name],
            }) + Queries.GetValueOrDefault(route);
        var address = route.Contains(OutsideTheApi.Name, StringComparison.Ordinal) ? path : $"/api{path}";
        var methods = method == AnyMethod ? EveryMethod : [HttpMethod.Parse(method)];
        return methods.Select(verb => (verb, new Uri(address, UriKind.Relative)));
    }

    private static string AnswerOf(string route, HttpResponseMessage response) =>
        response.IsSuccessStatusCode || (Redirections.Contains(route) && response.StatusCode == HttpStatusCode.Redirect)
            ? Allowed
            : ((int)response.StatusCode).ToString(CultureInfo.InvariantCulture);

    [GeneratedRegex(@"\{(?<name>\w+)[^}]*\}")]
    private static partial Regex Parameter();
}
