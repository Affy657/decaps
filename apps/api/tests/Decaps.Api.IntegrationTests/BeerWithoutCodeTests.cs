using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class BeerWithoutCodeTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private readonly string _name = $"Postiche {Guid.CreateVersion7().ToString("N")[^8..]}";
    private readonly string _code = SampleCodes.Next().Value;

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();
    private HttpClient _admin = new();
    private BeerId _beer;

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync();
        _lucas = await api.CreateMemberClientAsync();
        _admin = await api.CreateAdminClientAsync();
        _beer = await api.AddBeerAsync();
        await api.InDatabaseAsync(context => context.Beers
            .Where(beer => beer.Id == _beer)
            .ExecuteUpdateAsync(
                change => change
                    .SetProperty(beer => beer.Name, _name)
                    .SetProperty(beer => beer.IsWrittenAhead, true),
                Cancelled));
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Is_offered_to_the_member_who_types_its_name()
    {
        (await _adrien.ReadAsync<BeerSuggestionResponse[]>(
                $"/beers?search={Uri.EscapeDataString(_name)}&code={_code}"))
            .Should().Contain(beer => beer.Id == _beer.Value);
    }

    [Fact]
    public async Task Becomes_a_discovery_for_the_member_who_recognizes_it()
    {
        var found = await AddAsync(_adrien, SampleForms.Addition(Guid.CreateVersion7(), _code, beerId: _beer.Value));

        (found.Beer.Id, found.Discovered).Should().Be((_beer.Value, true));
    }

    [Fact]
    public async Task Stays_a_discovery_when_the_admin_recognizes_it_instead()
    {
        var added = await TypeAsync(_adrien, _code);
        await TypeAsync(_lucas, _code);

        await _admin.MergeAsync(_beer, new BeerId(added.Beer.Id));

        (await DiscoverersAsync()).Should().Equal(await MemberOfAsync(_code));
    }

    [Fact]
    public async Task Is_discovered_by_nobody_else_once_a_member_has_it()
    {
        await AddAsync(
            _lucas,
            SampleForms.Addition(Guid.CreateVersion7(), SampleCodes.Next().Value, beerId: _beer.Value));
        var lucas = await DiscoverersAsync();
        var added = await TypeAsync(_adrien, _code);

        await _admin.MergeAsync(_beer, new BeerId(added.Beer.Id));

        (await DiscoverersAsync()).Should().Equal(lucas);
    }

    [Fact]
    public async Task Leaves_alone_a_typed_beer_whose_discovery_was_already_paid()
    {
        var added = await TypeAsync(_adrien, _code);
        await ApproveAsync(added.Beer.Id);

        await _admin.MergeAsync(_beer, new BeerId(added.Beer.Id));

        (await DiscoverersAsync()).Should().BeEmpty();
    }

    private async Task ApproveAsync(Guid beer)
    {
        var addition = await api.InDatabaseAsync(context =>
            context.Additions.AsNoTracking().SingleAsync(sent => sent.BeerId == new BeerId(beer), Cancelled));
        using var approved = await _admin.PutAsync(
            new Uri($"/admin/additions/{addition.Id.Value}/approval", UriKind.Relative),
            content: null,
            Cancelled);
        approved.EnsureSuccessStatusCode();
    }

    private Task<List<MemberId?>> DiscoverersAsync() => api.InDatabaseAsync(async context =>
        (await context.CollectedBeers.AsNoTracking()
            .Where(collected => collected.BeerId == _beer && collected.IsDiscovery)
            .ToListAsync(Cancelled))
        .ConvertAll(collected => (MemberId?)collected.MemberId));

    private Task<MemberId?> MemberOfAsync(string code) => api.InDatabaseAsync(async context =>
        (await context.Additions.AsNoTracking().SingleAsync(sent => sent.Gtin == SampleCodes.Of(code), Cancelled))
        .MemberId);

    private static Task<NewBeer> TypeAsync(HttpClient member, string code) =>
        AddAsync(member, SampleForms.Addition(Guid.CreateVersion7(), code, name: "Postiche mal écrite"));

    private static async Task<NewBeer> AddAsync(HttpClient member, IReadOnlyDictionary<string, object> fields)
    {
        using var form = SampleForms.ContentOf(fields);
        using var added = await member.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);
        added.EnsureSuccessStatusCode();
        return (NewBeer)(await added.Content.ReadFromJsonAsync<ScanResponse>(ApiJson.Options, Cancelled))!;
    }
}
