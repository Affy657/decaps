using System.Web;
using AwesomeAssertions;
using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class AssistantConnectionTests
{
    private const string Client = "https://claude.ai/oauth/client";
    private const string ReturnAddress = "https://claude.ai/api/mcp/auth_callback";

    private static readonly DateTimeOffset Now = new(2026, 12, 28, 21, 0, 0, TimeSpan.Zero);
    private static readonly AssistantAddresses Addresses = new(new Uri("https://decaps.example/"));
    private static readonly AuthorizationRequest Request = new(
        "code",
        Client,
        ReturnAddress,
        SampleChallenge.Value,
        "S256",
        "https://decaps.example/api/mcp",
        "a state & more");

    private readonly Member _admin = SampleMembers.Of("Adrien", new EmailHash("adrien"));
    private readonly InMemoryAssistantAccesses _accesses = new();

    public static TheoryData<AuthorizationRequest> OtherRequests =>
    [
        Request with { ResponseType = "token" },
        Request with { ClientId = "https://claude.ai/" },
        Request with { ClientId = "http://claude.ai/oauth/client" },
        Request with { ClientId = "https://claude.ai.example/oauth/client" },
        Request with { ClientId = $"https://claude.ai/{new string('a', 200)}" },
        Request with { RedirectUri = "https://claude.ai/api/mcp/auth_callback/" },
        Request with { RedirectUri = "http://localhost:3000/callback" },
        Request with { CodeChallengeMethod = "plain" },
        Request with { CodeChallenge = "short" },
        Request with { Resource = "https://another.example/api/mcp" },
        Request with { State = new string('a', 2_001) },
    ];

    [Fact]
    public async Task Sends_Claude_back_with_a_code_and_its_own_state()
    {
        var address = await ApproveAsync(Request);

        address!.GetLeftPart(UriPartial.Path).Should().Be(ReturnAddress);
        var query = HttpUtility.ParseQueryString(address.Query);
        query["state"].Should().Be("a state & more");
        query["iss"].Should().Be("https://decaps.example");
        query["code"].Should().HaveLength(64);
        _accesses.All.Should().ContainSingle().Which.CodeHash.Should().NotBe(query["code"]);
    }

    [Fact]
    public async Task Accepts_a_request_without_a_state_nor_a_resource() =>
        (await ApproveAsync(Request with { Resource = null, State = null }))!.Query.Should().NotContain("state");

    [Theory]
    [MemberData(nameof(OtherRequests))]
    public async Task Refuses_what_does_not_come_from_Claude(AuthorizationRequest request)
    {
        (await ApproveAsync(request)).Should().BeNull();

        _accesses.All.Should().BeEmpty();
    }

    [Fact]
    public async Task Opens_the_catalog_with_the_tokens_given_for_the_code()
    {
        var given = await ConnectAsync();

        given.Lifetime.Should().Be(TimeSpan.FromHours(1));
        (await FindAsync(given.Tokens.Access)).Should().Be(_admin.Id);
        (await FindAsync(new AssistantSecret(given.Tokens.Refresh.Value))).Should().BeNull();
        (await FindAsync(given.Tokens.Access, Now.AddHours(1))).Should().BeNull();
    }

    [Fact]
    public async Task Keeps_going_with_the_refreshed_tokens()
    {
        var first = await ConnectAsync();

        var second = await RefreshAsync(first.Tokens.Refresh, Now.AddMinutes(55));

        (await FindAsync(first.Tokens.Access, Now.AddMinutes(55))).Should().BeNull();
        (await FindAsync(second!.Tokens.Access, Now.AddMinutes(100))).Should().Be(_admin.Id);
    }

    [Fact]
    public async Task Closes_the_access_when_a_secret_comes_back()
    {
        var first = await ConnectAsync();
        var second = await RefreshAsync(first.Tokens.Refresh, Now.AddMinutes(1));

        (await RefreshAsync(first.Tokens.Refresh, Now.AddMinutes(3))).Should().BeNull();

        (await FindAsync(second!.Tokens.Access, Now.AddMinutes(3))).Should().BeNull();
        _accesses.All.Should().BeEmpty();
    }

    [Fact]
    public async Task Closes_the_access_when_an_older_secret_comes_back()
    {
        var first = await ConnectAsync();
        var second = await RefreshAsync(first.Tokens.Refresh, Now.AddMinutes(1));
        await RefreshAsync(second!.Tokens.Refresh, Now.AddMinutes(2));

        (await RefreshAsync(first.Tokens.Refresh, Now.AddMinutes(3))).Should().BeNull();

        _accesses.All.Should().BeEmpty();
    }

    [Theory]
    [InlineData("unknown")]
    [InlineData("unknown.secret")]
    public async Task Refuses_an_unknown_secret(string secret)
    {
        await ConnectAsync();

        (await RefreshAsync(new RefreshToken(secret), Now)).Should().BeNull();
        (await FindAsync(new AssistantSecret(secret))).Should().BeNull();
        _accesses.All.Should().ContainSingle();
    }

    [Fact]
    public async Task Closes_as_soon_as_the_member_is_suspended()
    {
        var given = await ConnectAsync();

        _admin.Answer(new Standing([Strike.Give(
            new StrikeId(Guid.NewGuid()),
            _admin.Id,
            new Offence(StrikeReason.FakeBeer, IsSerious: true),
            Now)]));

        (await FindAsync(given.Tokens.Access)).Should().BeNull();
    }

    [Fact]
    public async Task Closes_as_soon_as_the_member_leaves_the_admin_list()
    {
        var given = await ConnectAsync();

        (await FindAsync(given.Tokens.Access, Now, new KnownAdmins())).Should().BeNull();
    }

    private Task<Uri?> ApproveAsync(AuthorizationRequest request) =>
        new ApproveAssistant(_accesses, Addresses, new FixedTime(Now))
            .ExecuteAsync(_admin.Id, request, CancellationToken.None);

    private async Task<GivenTokens> ConnectAsync()
    {
        var address = await ApproveAsync(Request);
        var code = new AssistantSecret(HttpUtility.ParseQueryString(address!.Query)["code"]!);
        var given = await Giving(Now).ForCodeAsync(code, SampleChallenge.Verifier, Client, CancellationToken.None);
        return given!;
    }

    private Task<GivenTokens?> RefreshAsync(RefreshToken used, DateTimeOffset at) =>
        Giving(at).ForRefreshAsync(used, Client, CancellationToken.None);

    private GiveAssistantTokens Giving(DateTimeOffset now) => new(_accesses, new FixedTime(now));

    private Task<MemberId?> FindAsync(AssistantSecret token, DateTimeOffset? now = null, KnownAdmins? admins = null) =>
        new FindAssistant(
            _accesses,
            new InMemoryAccounts { Members = { _admin } },
            admins ?? new KnownAdmins { Emails = { _admin.EmailHash } },
            new FixedTime(now ?? Now)).ExecuteAsync(token, CancellationToken.None);
}
