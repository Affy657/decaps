using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Api.Extras;
using Decaps.Api.Reviews;
using Decaps.Application.Maintenance;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class ExtraWrittenAheadTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string Name = "Turbo Mouette Citron";
    private const string TypedName = "Turbo Mouette jaune";

    private readonly ExtraId _extra = new(Guid.CreateVersion7());
    private readonly Gtin _code = SampleCodes.Next();

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();
    private HttpClient _admin = new();

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync();
        _lucas = await api.CreateMemberClientAsync();
        _admin = await api.CreateAdminClientAsync();
        BeerText.TryCreate(Name, out var name).Should().BeTrue();
        await api.InDatabaseAsync(context =>
        {
            context.AddRange(
                new Extra
                {
                    Id = _extra,
                    Name = name,
                    Family = ExtraFamily.EnergyDrink,
                    Format = BeerFormat.Can50,
                    IsWrittenAhead = true,
                },
                new ExtraCode(_code, _extra));
            return context.SaveChangesAsync(Cancelled);
        });
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Looks_unknown_to_the_first_member_who_scans_it()
    {
        (await ScanAsync(_adrien)).Should().Be(new UnknownCode(IsFirstAddition: true));
    }

    [Fact]
    public async Task Is_shown_at_once_when_we_already_have_its_photo()
    {
        await api.InDatabaseAsync(context => context.Extras
            .Where(extra => extra.Id == _extra)
            .ExecuteUpdateAsync(
                change => change.SetProperty(extra => extra.Photo, (PhotoName?)PhotoName.Generate()),
                Cancelled));

        (await ScanAsync(_adrien)).Should().BeOfType<NotABeer>();
    }

    [Fact]
    public async Task Joins_the_shelf_of_its_finder_under_our_name_and_with_their_format()
    {
        var found = await FindAsync(_adrien);

        (found.Extra.Id, found.Extra.Name, found.Extra.Format).Should().Be((_extra.Value, Name, BeerFormat.SlimCan25));
        found.Extra.OwnPhoto.Should().NotBeNull();
        (await ReadShelfAsync(_adrien)).Should().ContainSingle().Which.Extra.Should().Be(found.Extra);
    }

    [Fact]
    public async Task Is_found_even_when_the_member_says_that_it_is_a_beer()
    {
        using var form = SampleForms.ContentOf(SampleForms.Addition(Guid.CreateVersion7(), _code.Value, TypedName));
        using var response = await _adrien.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);

        (await response.Content.ReadFromJsonAsync<ScanResponse>(ApiJson.Options, Cancelled))
            .Should().BeOfType<NotABeer>().Which.Extra.Name.Should().Be(Name);
        (await ReadShelfAsync(_adrien)).Should().ContainSingle();
        (await FindInQueueAsync()).TypedName.Should().Be(TypedName);
    }

    [Fact]
    public async Task Is_an_ordinary_can_for_the_next_member()
    {
        await FindAsync(_adrien);

        (await ScanAsync(_lucas)).Should().BeOfType<NotABeer>().Which.Extra.Should().Match<ExtraResponse>(extra =>
            extra.Name == Name && extra.OwnPhoto == null);
    }

    [Fact]
    public async Task Is_found_by_one_of_two_members_who_arrive_together()
    {
        await Task.WhenAll(FindAsync(_adrien), FindAsync(_lucas));

        (await ReadQueueAsync()).Should().ContainSingle(waiting => waiting.Gtin == _code.Value);
        (await ReadShelfAsync(_adrien)).Should().ContainSingle();
        (await ReadShelfAsync(_lucas)).Should().ContainSingle();
    }

    [Fact]
    public async Task Gives_the_admin_the_name_that_the_member_typed()
    {
        await FindAsync(_adrien);

        var waiting = await FindInQueueAsync();

        (waiting.Extra.Name, waiting.TypedName).Should().Be((Name, TypedName));
    }

    [Fact]
    public async Task Leaves_out_the_typed_name_when_it_says_the_same()
    {
        await FindAsync(_adrien, Name);

        (await FindInQueueAsync()).TypedName.Should().BeNull();
    }

    [Fact]
    public async Task Stays_in_the_catalog_and_on_the_shelf_when_its_photo_is_refused()
    {
        await FindAsync(_adrien);

        await RejectAsync();

        (await ReadShelfAsync(_adrien)).Should().ContainSingle().Which.Extra.Should().Match<ExtraResponse>(extra =>
            extra.Name == Name && extra.OwnPhoto == null);
        (await ScanAsync(_lucas)).Should().BeOfType<NotABeer>();
    }

    [Fact]
    public async Task Waits_for_a_new_finder_once_its_photo_is_refused_and_the_member_removed_it()
    {
        await FindAsync(_adrien);
        await RejectAsync();

        using var removed = await _adrien.DeleteAsync(new Uri($"/me/extras/{_extra.Value}", UriKind.Relative), Cancelled);

        removed.EnsureSuccessStatusCode();
        (await ScanAsync(_lucas)).Should().BeOfType<UnknownCode>();
        (await FindAsync(_lucas)).Extra.Id.Should().Be(_extra.Value);
    }

    [Fact]
    public async Task Erases_at_night_the_photo_that_was_refused()
    {
        await FindAsync(_adrien);
        await RejectAsync();

        using (var scope = api.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<EraseExpired>().ExecuteAsync(Cancelled);
        }

        (await api.InDatabaseAsync(context => context.ExtraAdditions.AsNoTracking()
            .SingleAsync(addition => addition.Gtin == _code, Cancelled))).Photo.Should().BeNull();
    }

    private Task<ScanResponse> ScanAsync(HttpClient member) => member.ReadAsync<ScanResponse>($"/codes/{_code.Value}");

    private static Task<List<OwnedExtraResponse>> ReadShelfAsync(HttpClient member) =>
        member.ReadAsync<List<OwnedExtraResponse>>("/me/extras");

    private async Task<NotABeer> FindAsync(HttpClient member, string typed = TypedName)
    {
        using var form = SampleForms.ContentOf(SampleForms.Extra(_code.Value, typed));
        using var response = await member.PostAsync(new Uri("/me/extras", UriKind.Relative), form, Cancelled);
        return (await response.Content.ReadFromJsonAsync<ScanResponse>(ApiJson.Options, Cancelled))
            .Should().BeOfType<NotABeer>().Subject;
    }

    private async Task<IReadOnlyList<ExtraToCheckResponse>> ReadQueueAsync() =>
        (await _admin.ReadAsync<ReviewsResponse>("/admin/reviews")).Extras;

    private async Task<ExtraToCheckResponse> FindInQueueAsync() =>
        (await ReadQueueAsync()).Single(waiting => waiting.Gtin == _code.Value);

    private async Task RejectAsync()
    {
        using var response = await _admin.PutAsJsonAsync(
            new Uri($"/admin/extra-additions/{(await FindInQueueAsync()).Id}/rejection", UriKind.Relative),
            new { strike = (StrikeReason?)null },
            ApiJson.Options,
            Cancelled);
        response.EnsureSuccessStatusCode();
    }
}
