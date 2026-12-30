using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Domain.Members;

namespace Decaps.Api.IntegrationTests;

public sealed class PasskeyEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IDisposable
{
    private const string Android =
        "Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36";

    private readonly FakeAuthenticator _authenticator = new();

    public void Dispose() => _authenticator.Dispose();

    [Fact]
    public async Task Opens_a_session_with_the_passkey_created_from_the_account()
    {
        using var phone = await api.CreateMemberClientAsync();
        phone.DefaultRequestHeaders.Add("User-Agent", Android);
        await _authenticator.RegisterAsync(phone);
        using var signedOut = api.CreateClient();

        using var opened = await OpenAsync(signedOut, await _authenticator.SignInAsync(signedOut));

        opened.StatusCode.Should().Be(HttpStatusCode.OK);
        var token = opened.Headers.GetValues("Set-Cookie").Single().Split(';')[0].Split('=')[1];
        using var back = api.CreateClientWithSession(token);
        (await UsernameOfAsync(back)).Should().Be(await UsernameOfAsync(phone));
        var passkey = (await phone.ReadAsync<PasskeyResponse[]>("/me/passkeys")).Should().ContainSingle().Subject;
        passkey.Credential.Should().Be(_authenticator.Credential);
        passkey.Manager.Should().Be(PasskeyManager.GooglePasswordManager);
        passkey.System.Should().Be(DeviceSystem.Android);
        passkey.Browser.Should().Be(Browser.Chrome);
        passkey.LastUsedOn.Should().NotBeNull();
    }

    [Fact]
    public async Task Refuses_the_same_answer_twice()
    {
        using var phone = await api.CreateMemberClientAsync();
        await _authenticator.RegisterAsync(phone);
        var answer = await _authenticator.SignInAsync(phone);
        using var visitor = api.CreateClient();

        var statuses = await Task.WhenAll(Enumerable.Range(0, 4).Select(async _ =>
        {
            using var opened = await OpenAsync(visitor, answer);
            return opened.StatusCode;
        }));

        statuses.Should().ContainSingle(status => status == HttpStatusCode.OK);
    }

    [Fact]
    public async Task Refuses_a_passkey_whose_owner_was_not_checked_or_that_answers_another_site()
    {
        using var phone = await api.CreateMemberClientAsync();
        await _authenticator.RegisterAsync(phone);

        _authenticator.ChecksItsOwner = false;
        await ShouldBeRefusedAsync(phone);
        _authenticator.ChecksItsOwner = true;
        _authenticator.Site = "https://decaps.example";
        await ShouldBeRefusedAsync(phone);
        _authenticator.Site = "http://localhost:4000";
        await ShouldBeRefusedAsync(phone);
    }

    [Fact]
    public async Task Keeps_no_passkey_whose_owner_was_not_checked_or_that_comes_from_another_site()
    {
        using var phone = await api.CreateMemberClientAsync();

        _authenticator.ChecksItsOwner = false;
        await ShouldNotBeKeptAsync(phone);
        _authenticator.ChecksItsOwner = true;
        _authenticator.Site = "http://localhost:4000";
        await ShouldNotBeKeptAsync(phone);
    }

    [Fact]
    public async Task Keeps_no_public_key_longer_than_its_column()
    {
        using var phone = await api.CreateMemberClientAsync();
        _authenticator.PublicKeyPadding = 1000;

        await ShouldNotBeKeptAsync(phone);
    }

    [Fact]
    public async Task Keeps_no_passkey_whose_certificate_breaks_its_reader()
    {
        using var phone = await api.CreateMemberClientAsync();
        _authenticator.ShowsABrokenCertificate = true;

        await ShouldNotBeKeptAsync(phone);
    }

    [Fact]
    public async Task Refuses_the_signature_of_another_passkey_and_the_handle_of_another_member()
    {
        using var phone = await api.CreateMemberClientAsync();
        await _authenticator.RegisterAsync(phone);
        using var other = await api.CreateMemberClientAsync();
        using var thief = new FakeAuthenticator();
        await thief.RegisterAsync(other);
        var stolen = await thief.SignInAsync(other);
        var own = await _authenticator.SignInAsync(phone);

        await ShouldRefuseAsync(phone, stolen with { Credential = own.Credential }, ErrorCode.PasskeyRefused);
        await ShouldRefuseAsync(phone, own with { MemberHandle = stolen.MemberHandle }, ErrorCode.PasskeyRefused);
    }

    [Theory]
    [InlineData("")]
    [InlineData("%%%")]
    [InlineData("AAAA")]
    [InlineData("oWNmbXQ")]
    public async Task Refuses_an_unreadable_answer(string unreadable)
    {
        using var phone = await api.CreateMemberClientAsync();
        var created = await _authenticator.CreateAsync(phone);
        foreach (var body in new[]
        {
            created with { ClientData = unreadable },
            created with { Attestation = unreadable },
        })
        {
            using var answer = await FakeAuthenticator.PostAsync(phone, "/me/passkeys", body);
            await ShouldSayAsync(answer, HttpStatusCode.BadRequest, ErrorCode.PasskeyRefused);
        }

        await _authenticator.RegisterAsync(phone);
        var own = await _authenticator.SignInAsync(phone);
        await ShouldRefuseAsync(phone, own with { ClientData = unreadable }, ErrorCode.PasskeyRefused);
        await ShouldRefuseAsync(phone, own with { AuthenticatorData = unreadable }, ErrorCode.PasskeyRefused);
        await ShouldRefuseAsync(phone, own with { Signature = unreadable }, ErrorCode.PasskeyRefused);
        await ShouldRefuseAsync(phone, own with { MemberHandle = unreadable }, ErrorCode.PasskeyRefused);
    }

    [Theory]
    [InlineData("")]
    [InlineData("a\0bc")]
    public async Task Refuses_a_credential_that_no_phone_can_give(string credential)
    {
        using var phone = await api.CreateMemberClientAsync();
        var created = await _authenticator.CreateAsync(phone);

        using var answer = await FakeAuthenticator.PostAsync(phone, "/me/passkeys", created with { Credential = credential });
        await ShouldSayAsync(answer, HttpStatusCode.BadRequest, ErrorCode.PasskeyRefused);
        await ShouldRefuseAsync(
            phone,
            (await _authenticator.SignInAsync(phone)) with { Credential = credential },
            ErrorCode.PasskeyRefused);
    }

    [Fact]
    public async Task Forgets_a_deleted_passkey()
    {
        using var phone = await api.CreateMemberClientAsync();
        await _authenticator.RegisterAsync(phone);
        var kept = (await phone.ReadAsync<PasskeyResponse[]>("/me/passkeys")).Single();

        using var removed = await phone.DeleteAsync(Address($"/me/passkeys/{kept.Id}"), Cancelled);

        removed.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await phone.ReadAsync<PasskeyResponse[]>("/me/passkeys")).Should().BeEmpty();
        await ShouldRefuseAsync(phone, await _authenticator.SignInAsync(phone), ErrorCode.UnknownPasskey);
    }

    [Fact]
    public async Task Leaves_the_passkey_of_another_member()
    {
        using var phone = await api.CreateMemberClientAsync();
        await _authenticator.RegisterAsync(phone);
        var kept = (await phone.ReadAsync<PasskeyResponse[]>("/me/passkeys")).Single();
        using var stranger = await api.CreateMemberClientAsync();

        using var refused = await stranger.DeleteAsync(Address($"/me/passkeys/{kept.Id}"), Cancelled);

        refused.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await stranger.ReadAsync<PasskeyResponse[]>("/me/passkeys")).Should().BeEmpty();
        (await phone.ReadAsync<PasskeyResponse[]>("/me/passkeys")).Should().ContainSingle();
    }

    [Fact]
    public async Task Keeps_ten_passkeys_when_twenty_arrive_at_the_same_time()
    {
        using var phone = await api.CreateMemberClientAsync();
        var authenticators = Enumerable.Range(0, 20).Select(_ => new FakeAuthenticator()).ToList();
        var created = await Task.WhenAll(authenticators.Select(authenticator => authenticator.CreateAsync(phone)));

        var statuses = await Task.WhenAll(created.Select(async body =>
        {
            using var answer = await FakeAuthenticator.PostAsync(phone, "/me/passkeys", body);
            return answer.StatusCode;
        }));

        authenticators.ForEach(authenticator => authenticator.Dispose());
        statuses.Count(status => status == HttpStatusCode.NoContent).Should().Be(Passkey.MostPerMember);
        statuses.Count(status => status == HttpStatusCode.Conflict).Should().Be(20 - Passkey.MostPerMember);
        (await phone.ReadAsync<PasskeyResponse[]>("/me/passkeys")).Should().HaveCount(Passkey.MostPerMember);
    }

    [Fact]
    public async Task Keeps_a_passkey_for_one_member_only()
    {
        using var phone = await api.CreateMemberClientAsync();
        await _authenticator.RegisterAsync(phone);
        using var other = await api.CreateMemberClientAsync();

        using var answer = await FakeAuthenticator.PostAsync(other, "/me/passkeys", await _authenticator.CreateAsync(other));

        await ShouldSayAsync(answer, HttpStatusCode.BadRequest, ErrorCode.PasskeyRefused);
        (await other.ReadAsync<PasskeyResponse[]>("/me/passkeys")).Should().BeEmpty();
    }

    [Fact]
    public async Task Names_the_passkeys_already_there_then_stops_at_ten()
    {
        using var phone = await api.CreateMemberClientAsync();
        await _authenticator.RegisterAsync(phone);
        using var asked = await FakeAuthenticator.PostAsync(phone, "/me/passkeys/challenges", body: null);
        var creation = await asked.Content.ReadFromJsonAsync<NewPasskeyResponse>(ApiJson.Options, Cancelled);
        creation!.KnownCredentials.Should().Equal(_authenticator.Credential);
        creation.Username.Should().Be(await UsernameOfAsync(phone));
        for (var number = 1; number < Passkey.MostPerMember; number++)
        {
            using var another = new FakeAuthenticator();
            await another.RegisterAsync(phone);
        }

        using var refused = await FakeAuthenticator.PostAsync(phone, "/me/passkeys/challenges", body: null);

        await ShouldSayAsync(refused, HttpStatusCode.Conflict, ErrorCode.TooManyPasskeys);
    }

    [Fact]
    public async Task Writes_nothing_before_the_phone_answers()
    {
        using var phone = await api.CreateMemberClientAsync();
        var before = await api.ReadEveryRowAsync();

        await _authenticator.CreateAsync(phone);
        await _authenticator.SignInAsync(phone);

        (await api.ReadEveryRowAsync()).Should().Be(before);
    }

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private static Uri Address(string path) => new(path, UriKind.Relative);

    private static async Task<string> UsernameOfAsync(HttpClient client) =>
        (await client.ReadAsync<ProfileResponse>("/me")).Username;

    private static Task<HttpResponseMessage> OpenAsync(HttpClient client, PasskeySessionBody body) =>
        FakeAuthenticator.PostAsync(client, "/auth/passkeys/sessions", body);

    private async Task ShouldBeRefusedAsync(HttpClient client) =>
        await ShouldRefuseAsync(client, await _authenticator.SignInAsync(client), ErrorCode.PasskeyRefused);

    private async Task ShouldNotBeKeptAsync(HttpClient client)
    {
        using var answer = await FakeAuthenticator.PostAsync(client, "/me/passkeys", await _authenticator.CreateAsync(client));
        await ShouldSayAsync(answer, HttpStatusCode.BadRequest, ErrorCode.PasskeyRefused);
    }

    private static async Task ShouldRefuseAsync(HttpClient client, PasskeySessionBody body, ErrorCode expected)
    {
        using var answer = await OpenAsync(client, body);
        await ShouldSayAsync(answer, HttpStatusCode.BadRequest, expected);
        answer.Headers.Contains("Set-Cookie").Should().BeFalse();
    }

    private static async Task ShouldSayAsync(HttpResponseMessage answer, HttpStatusCode status, ErrorCode expected)
    {
        answer.StatusCode.Should().Be(status);
        var problem = await answer.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, Cancelled);
        problem!.Code.Should().Be(expected);
    }
}
