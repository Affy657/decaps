using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class CodeEditingTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private HttpClient _admin = new();

    public async ValueTask InitializeAsync() => _admin = await api.CreateAdminClientAsync();

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Replaces_a_misread_code_and_keeps_the_collections()
    {
        var beer = await api.AddBeerAsync();
        var (misread, right) = (await api.AddCodeAsync(beer), SampleCodes.Next());
        using var member = await api.CreateMemberClientAsync();
        await member.ScanAsync(misread.Value);
        var addition = await AddCodeToCheckAsync(beer, misread);
        var claim = await ClaimAsync(misread);

        (await ReplaceAsync(misread, right)).Should().Be((HttpStatusCode.NoContent, null));

        (await FindCodeAsync(misread)).Should().BeNull();
        var code = (await FindCodeAsync(right))!;
        (code.BeerId, code.Format).Should().Be((beer, BeerFormat.Can50));
        (await CollectedAsync(beer)).Should().ContainSingle()
            .Which.Formats.Should().ContainSingle()
            .Which.Code.Should().Be(right);
        (await FindAdditionAsync(addition)).Should().Be((right, beer, ReviewStatus.ToCheck));
        (await FindClaimAsync(claim)).Should().Be((right, ReviewStatus.ToCheck));
    }

    [Fact]
    public async Task Joins_the_misread_code_to_the_right_one_when_the_beer_already_has_it()
    {
        var beer = await api.AddBeerAsync();
        var (misread, right) = (await api.AddCodeAsync(beer), SampleCodes.Next());
        await AddKnownCodeAsync(BeerCode.Of(right, beer, BeerFormat.Bottle33, 33));
        using var member = await api.CreateMemberClientAsync();
        await member.ScanAsync(misread.Value);
        var addition = await AddCodeToCheckAsync(beer, misread);
        var claim = await ClaimAsync(misread);

        (await ReplaceAsync(misread, right)).Should().Be((HttpStatusCode.NoContent, null));

        (await FindCodeAsync(misread)).Should().BeNull();
        (await FindCodeAsync(right)).Should().Be(BeerCode.Of(right, beer, BeerFormat.Bottle33, 33));
        var format = (await CollectedAsync(beer)).Should().ContainSingle().Which.Formats.Should().ContainSingle().Which;
        (format.Code, format.Format).Should().Be((right, BeerFormat.Bottle33));
        (await FindAdditionAsync(addition)).Should().Be((right, beer, ReviewStatus.Approved));
        (await FindClaimAsync(claim)).Should().Be((misread, ReviewStatus.Rejected));
    }

    [Fact]
    public async Task Keeps_a_beer_to_check_when_its_misread_code_joins_the_right_one()
    {
        var beer = await api.AddBeerAsync();
        var addition = await api.AddNewBeerToCheckAsync(beer);
        await AddKnownCodeAsync(BeerCode.Of(addition.Gtin, beer, BeerFormat.Can50, 50));
        var right = await api.AddCodeAsync(beer);

        await ReplaceAsync(addition.Gtin, right);

        (await FindAdditionAsync(addition.Id)).Should().Be((right, beer, ReviewStatus.ToCheck));
    }

    [Fact]
    public async Task Approves_no_new_code_by_joining_it_to_a_beer_still_to_check()
    {
        var beer = await api.AddBeerAsync();
        await api.AddNewBeerToCheckAsync(beer);
        var (misread, right) = (await api.AddCodeAsync(beer), await api.AddCodeAsync(beer));
        var addition = await AddCodeToCheckAsync(beer, misread);

        (await ReplaceAsync(misread, right)).Should().Be((HttpStatusCode.Conflict, ErrorCode.BeerToCheck));

        (await FindAdditionAsync(addition)).Should().Be((misread, beer, ReviewStatus.ToCheck));
    }

    [Fact]
    public async Task Answers_the_same_when_a_replacement_is_sent_twice()
    {
        var (misread, right) = (await api.AddCodeAsync(await api.AddBeerAsync()), SampleCodes.Next());

        await ReplaceAsync(misread, right);

        (await ReplaceAsync(misread, right)).Should().Be((HttpStatusCode.NoContent, null));
    }

    [Fact]
    public async Task Refuses_the_code_of_another_beer_of_a_pack_or_of_an_extra()
    {
        var beer = await api.AddBeerAsync();
        var misread = await api.AddCodeAsync(beer);
        var taken = await api.AddCodeAsync(await api.AddBeerAsync());
        var pack = SampleCodes.Next();
        await AddKnownCodeAsync(BeerCode.OfPack(pack, beer));

        (await ReplaceAsync(misread, taken)).Should().Be((HttpStatusCode.Conflict, ErrorCode.CodeTaken));
        (await ReplaceAsync(misread, pack)).Should().Be((HttpStatusCode.Conflict, ErrorCode.CodeTaken));

        (await ReplaceAsync(misread, SampleCodes.Of(PostgresApiFixture.GullCode))).Should().Be((HttpStatusCode.Conflict, ErrorCode.CodeTaken));

        (await FindCodeAsync(misread))!.BeerId.Should().Be(beer);
    }

    [Fact]
    public async Task Replaces_only_a_known_code_by_another_valid_one()
    {
        var code = await api.AddCodeAsync(await api.AddBeerAsync());

        (await ReplaceAsync(SampleCodes.Next(), SampleCodes.Next())).Status.Should().Be(HttpStatusCode.NotFound);
        (await ReplaceAsync(code, code)).Status.Should().Be(HttpStatusCode.BadRequest);
        (await SendAsync(HttpMethod.Put, $"/admin/codes/{code}/replacement", new { gtin = "123" }))
            .Should().Be((HttpStatusCode.BadRequest, ErrorCode.InvalidGtin));
    }

    [Fact]
    public async Task Moves_a_code_with_the_beer_of_those_who_scanned_it()
    {
        var (mixed, right) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        var (kept, moved) = (await api.AddCodeAsync(mixed), await api.AddCodeAsync(mixed));
        using var both = await api.CreateMemberClientAsync();
        await both.ScanAsync(kept.Value);
        await both.ScanAsync(moved.Value, "bottle33");
        using var onlyMoved = await api.CreateMemberClientAsync();
        await onlyMoved.ScanAsync(moved.Value);
        await RateAsync(onlyMoved, mixed);
        using var owner = await api.CreateMemberClientAsync();
        var known = await api.AddCodeAsync(right);
        await owner.ScanAsync(known.Value);
        var addition = await AddCodeToCheckAsync(mixed, moved);

        (await MoveAsync(moved, right)).Should().Be((HttpStatusCode.NoContent, null));

        (await FindCodeAsync(moved))!.BeerId.Should().Be(right);
        (await FindCodeAsync(kept))!.BeerId.Should().Be(mixed);
        CodesOf(await CollectedAsync(mixed)).Should().Equal(kept);
        CodesOf(await CollectedAsync(right)).Should().BeEquivalentTo([known, moved, moved]);
        (await CollectedAsync(right)).Select(collected => collected.Rating?.Stars).Should().BeEquivalentTo([4.5m, (decimal?)null, null]);
        (await CollectedAsync(right)).Where(collected => collected.IsDiscovery)
            .Should().NotContain(collected => collected.Formats.Any(format => format.Code == moved));
        (await FindAdditionAsync(addition)).Should().Be((moved, right, ReviewStatus.ToCheck));
    }

    [Fact]
    public async Task Settles_the_claims_that_the_move_proves_right()
    {
        var right = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(await api.AddBeerAsync());
        BeerName.TryCreate("Postiche Original", out var typed);
        var claims = new[]
        {
            await ClaimAsync(code, new RightBeer.Known(right)),
            await ClaimAsync(code, new RightBeer.Named(typed)),
            await ClaimAsync(code),
        };

        await MoveAsync(code, right);

        var statuses = new List<ReviewStatus>();
        foreach (var claim in claims)
        {
            statuses.Add((await FindClaimAsync(claim)).Status);
        }

        statuses.Should().Equal(ReviewStatus.Approved, ReviewStatus.Approved, ReviewStatus.ToCheck);
    }

    [Fact]
    public async Task Gives_the_discovery_of_a_beer_that_nobody_had_to_the_first_member_moved()
    {
        var (right, code) = (await api.AddBeerAsync(), await api.AddCodeAsync(await api.AddBeerAsync()));
        using var member = await api.CreateMemberClientAsync();
        await member.ScanAsync(code.Value);

        await MoveAsync(code, right);

        (await CollectedAsync(right)).Should().ContainSingle().Which.IsDiscovery.Should().BeTrue();
    }

    [Fact]
    public async Task Splits_a_code_into_a_new_beer_that_the_first_member_discovered()
    {
        var mixed = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(mixed);
        using var first = await api.CreateMemberClientAsync();
        await first.ScanAsync(code.Value);
        using var second = await api.CreateMemberClientAsync();
        await second.ScanAsync(code.Value);
        var beer = new BeerId(Guid.CreateVersion7());

        (await MoveAsync(code, beer, Original)).Should().Be((HttpStatusCode.NoContent, null));

        (await FindBeerAsync(beer)).Should().BeEquivalentTo(OriginalAs(beer));
        (await FindCodeAsync(code))!.BeerId.Should().Be(beer);
        (await CollectedAsync(mixed)).Should().BeEmpty();
        (await CollectedAsync(beer)).OrderBy(collected => collected.AddedAt)
            .Select(collected => collected.IsDiscovery).Should().Equal(true, false);
    }

    [Fact]
    public async Task Answers_the_same_when_a_split_is_sent_twice()
    {
        var code = await api.AddCodeAsync(await api.AddBeerAsync());
        var beer = new BeerId(Guid.CreateVersion7());

        await MoveAsync(code, beer, Original);
        (await MoveAsync(code, beer, Original)).Should().Be((HttpStatusCode.NoContent, null));

        (await FindCodeAsync(code))!.BeerId.Should().Be(beer);
    }

    [Fact]
    public async Task Moves_nothing_to_a_beer_still_to_check_nor_to_an_unknown_one()
    {
        var beer = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(beer);
        var waiting = await api.AddBeerAsync();
        await api.AddNewBeerToCheckAsync(waiting);

        (await MoveAsync(code, waiting)).Should().Be((HttpStatusCode.Conflict, ErrorCode.BeerToCheck));
        (await MoveAsync(code, new BeerId(Guid.CreateVersion7()))).Status.Should().Be(HttpStatusCode.NotFound);
        (await MoveAsync(SampleCodes.Next(), beer)).Status.Should().Be(HttpStatusCode.NotFound);
        (await MoveAsync(code, new BeerId(Guid.CreateVersion7()), new { name = " ", brand = "", variant = "", color = "blonde" }))
            .Status.Should().Be(HttpStatusCode.BadRequest);

        (await FindCodeAsync(code))!.BeerId.Should().Be(beer);
    }

    [Fact]
    public async Task Creates_a_beer_with_its_first_code()
    {
        var (beer, code) = (new BeerId(Guid.CreateVersion7()), SampleCodes.Next());

        (await CreateAsync(beer, new { gtin = code.Value, format = "can50", volumeCentiliters = 50 }))
            .Should().Be((HttpStatusCode.NoContent, null));

        (await FindBeerAsync(beer)).Should().BeEquivalentTo(OriginalAs(beer));
        (await FindCodeAsync(code)).Should().Be(BeerCode.Of(code, beer, BeerFormat.Can50, 50));
    }

    [Fact]
    public async Task Creates_a_beer_without_a_code_once()
    {
        var beer = new BeerId(Guid.CreateVersion7());

        (await CreateAsync(beer)).Should().Be((HttpStatusCode.NoContent, null));
        (await CreateAsync(beer)).Should().Be((HttpStatusCode.NoContent, null));

        (await FindBeerAsync(beer)).Should().BeEquivalentTo(OriginalAs(beer));
    }

    [Fact]
    public async Task Creates_no_beer_when_its_code_is_taken_or_wrong()
    {
        var beer = new BeerId(Guid.CreateVersion7());
        var taken = await api.AddCodeAsync(await api.AddBeerAsync());

        (await CreateAsync(beer, new { gtin = taken.Value, format = "can50", volumeCentiliters = 50 }))
            .Should().Be((HttpStatusCode.Conflict, ErrorCode.CodeTaken));
        (await CreateAsync(beer, new { gtin = PostgresApiFixture.GullCode, format = "can50", volumeCentiliters = 50 }))
            .Should().Be((HttpStatusCode.Conflict, ErrorCode.CodeTaken));
        (await CreateAsync(beer, new { gtin = "123", format = "can50", volumeCentiliters = 50 }))
            .Should().Be((HttpStatusCode.BadRequest, ErrorCode.InvalidGtin));

        (await FindBeerAsync(beer)).Should().BeNull();
    }

    private static object Original { get; } = new
    {
        name = "Postiche Original",
        brand = "Postiche",
        variant = "Original",
        style = (string?)null,
        color = "blonde",
        alcoholByVolume = 8.6,
    };

    private static Beer OriginalAs(BeerId id) =>
        Beer.Describe(id, "Postiche Original", "Postiche", "Original", style: null, BeerColor.Blonde, 8.6m)!;

    private static IEnumerable<Gtin> CodesOf(IEnumerable<CollectedBeer> collected) =>
        collected.SelectMany(beer => beer.Formats).Select(format => format.Code);

    private static async Task RateAsync(HttpClient member, BeerId beer)
    {
        using var rated = await member.PutAsJsonAsync(
            new Uri($"/me/collection/{beer.Value}/rating", UriKind.Relative),
            new { rating = 4.5 },
            TestContext.Current.CancellationToken);
        rated.EnsureSuccessStatusCode();
    }

    private Task<(HttpStatusCode Status, ErrorCode? Code)> ReplaceAsync(Gtin misread, Gtin right) =>
        SendAsync(HttpMethod.Put, $"/admin/codes/{misread}/replacement", new { gtin = right.Value });

    private Task<(HttpStatusCode Status, ErrorCode? Code)> MoveAsync(Gtin code, BeerId beer, object? newBeer = null) =>
        SendAsync(HttpMethod.Put, $"/admin/codes/{code}/beer", new { beer = beer.Value, newBeer });

    private Task<(HttpStatusCode Status, ErrorCode? Code)> CreateAsync(BeerId beer, object? code = null) =>
        SendAsync(HttpMethod.Post, "/admin/beers", new { id = beer.Value, beer = Original, code });

    private async Task<(HttpStatusCode Status, ErrorCode? Code)> SendAsync(HttpMethod method, string path, object body)
    {
        using var request = new HttpRequestMessage(method, new Uri(path, UriKind.Relative));
        request.Content = JsonContent.Create(body);
        using var response = await _admin.SendAsync(request, TestContext.Current.CancellationToken);
        var code = response.IsSuccessStatusCode || response.Content.Headers.ContentLength == 0
            ? null
            : (await response.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken))?.Code;
        return (response.StatusCode, code);
    }

    private Task<int> AddKnownCodeAsync(BeerCode code) => api.InDatabaseAsync(context =>
    {
        context.Add(code);
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    private async Task<AdditionId> AddCodeToCheckAsync(BeerId beer, Gtin code)
    {
        var submission = new Submission(
            await api.JoinAsync(),
            code,
            BeerFormat.Can50,
            api.Photos.Add(SamplePhotos.Jpeg(1200, 1600)),
            TimeProvider.System.GetUtcNow());
        var addition = Addition.OfNewCode(submission, beer);
        await api.InDatabaseAsync(context =>
        {
            context.Add(addition);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return addition.Id;
    }

    private async Task<CodeClaimId> ClaimAsync(Gtin code, RightBeer? right = null)
    {
        var claimed = right ?? new RightBeer.Known(PostgresApiFixture.Blonde);
        var claim = CodeClaim.Open(await api.JoinAsync(), code, claimed, TimeProvider.System.GetUtcNow());
        await api.InDatabaseAsync(context =>
        {
            context.Add(claim);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return claim.Id;
    }

    private Task<Beer?> FindBeerAsync(BeerId id) => api.InDatabaseAsync(context =>
        context.Beers.SingleOrDefaultAsync(beer => beer.Id == id, TestContext.Current.CancellationToken));

    private Task<BeerCode?> FindCodeAsync(Gtin gtin) => api.InDatabaseAsync(context =>
        context.BeerCodes.SingleOrDefaultAsync(code => code.Gtin == gtin, TestContext.Current.CancellationToken));

    private Task<List<CollectedBeer>> CollectedAsync(BeerId beer) => api.InDatabaseAsync(context =>
        context.CollectedBeers.Where(collected => collected.BeerId == beer).ToListAsync(TestContext.Current.CancellationToken));

    private async Task<(Gtin Code, BeerId? Beer, ReviewStatus Status)> FindAdditionAsync(AdditionId id)
    {
        var addition = await api.InDatabaseAsync(context =>
            context.Additions.SingleAsync(known => known.Id == id, TestContext.Current.CancellationToken));
        return (addition.Gtin, addition.BeerId, addition.Status);
    }

    private async Task<(Gtin Code, ReviewStatus Status)> FindClaimAsync(CodeClaimId id)
    {
        var claim = await api.InDatabaseAsync(context =>
            context.CodeClaims.SingleAsync(known => known.Id == id, TestContext.Current.CancellationToken));
        return (claim.Gtin, claim.Status);
    }
}
