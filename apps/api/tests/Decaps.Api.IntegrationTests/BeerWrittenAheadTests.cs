using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Api.Friends;
using Decaps.Api.Reviews;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class BeerWrittenAheadTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();
    private BeerId _beer;
    private string _code = string.Empty;

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync();
        _lucas = await api.CreateMemberClientAsync();
        _beer = await api.AddBeerAsync();
        _code = (await api.AddCodeAsync(_beer)).Value;
        await api.InDatabaseAsync(context => context.Beers
            .Where(beer => beer.Id == _beer)
            .ExecuteUpdateAsync(change => change.SetProperty(beer => beer.IsWrittenAhead, true), Cancelled));
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Looks_unknown_to_the_first_member_who_scans_it()
    {
        (await _adrien.ReadAsync<ScanResponse>($"/codes/{_code}")).Should().Be(new UnknownCode(IsFirstAddition: true));
    }

    [Fact]
    public async Task Has_the_format_that_its_finder_holds_rather_than_ours()
    {
        await api.InDatabaseAsync(context => context.BeerCodes
            .Where(code => code.BeerId == _beer)
            .ExecuteUpdateAsync(
                change => change
                    .SetProperty(code => code.Format, BeerFormat.Can50)
                    .SetProperty(code => code.VolumeCentiliters, 50),
                Cancelled));

        var found = await FindAsync(_adrien);

        (found.Format, found.IsFormatPicked).Should().Be((BeerFormat.Bottle33, true));
        var code = await api.InDatabaseAsync(context =>
            context.BeerCodes.AsNoTracking().SingleAsync(known => known.BeerId == _beer, Cancelled));
        (code.Format, code.VolumeCentiliters).Should().Be((BeerFormat.Bottle33, null));
    }

    [Fact]
    public async Task Stays_out_of_the_suggestions_for_its_own_code_until_it_is_found()
    {
        var name = $"Postiche {Guid.CreateVersion7().ToString("N")[^8..]}";
        await api.InDatabaseAsync(context => context.Beers
            .Where(beer => beer.Id == _beer)
            .ExecuteUpdateAsync(change => change.SetProperty(beer => beer.Name, name), Cancelled));
        (await SuggestedForItsCodeAsync()).Should().BeFalse();

        await FindAsync(_adrien);

        (await SuggestedForItsCodeAsync()).Should().BeTrue();

        async Task<bool> SuggestedForItsCodeAsync() =>
            (await _lucas.ReadAsync<BeerSuggestionResponse[]>($"/beers?search={Uri.EscapeDataString(name)}&code={_code}"))
            .Any(beer => beer.Id == _beer.Value);
    }

    [Fact]
    public async Task Becomes_a_discovery_filed_where_the_catalog_expects_it()
    {
        var found = await FindAsync(_adrien);

        found.Beer.Id.Should().Be(_beer.Value);
        found.Beer.Name.Should().Be("Postiche Lune");
        (found.Discovered, found.Format, found.EarnedExperience).Should().Be((true, BeerFormat.Bottle33, 45));
    }

    [Fact]
    public async Task Keeps_the_photo_and_the_typed_name_for_the_admin()
    {
        await FindAsync(_adrien);

        var addition = await api.InDatabaseAsync(context =>
            context.Additions.AsNoTracking().SingleAsync(sent => sent.BeerId == _beer, Cancelled));
        (addition.Kind, addition.Status).Should().Be((AdditionKind.Photo, ReviewStatus.ToCheck));
        using var admin = await api.CreateAdminClientAsync();
        var queue = await admin.ReadAsync<ReviewsResponse>("/admin/reviews");
        queue.Additions.Single(toCheck => toCheck.Id == addition.Id.Value).TypedName.Should().Be("Postiche de la Lune");
    }

    [Fact]
    public async Task Is_an_ordinary_beer_for_the_next_member()
    {
        await FindAsync(_adrien);

        (await _lucas.ReadAsync<ScanResponse>($"/codes/{_code}")).Should().BeOfType<NotOwned>()
            .Which.CatalogBeer.Name.Should().Be("Postiche Lune");
    }

    [Fact]
    public async Task Waits_for_a_new_finder_once_its_photo_is_refused_and_the_member_removed_it()
    {
        await FindAsync(_adrien);
        await DecideAsync("rejection");
        (await _lucas.ReadAsync<ScanResponse>($"/codes/{_code}")).Should().BeOfType<NotOwned>();

        using var removed = await _adrien.DeleteAsync(new Uri($"/me/collection/{_beer.Value}", UriKind.Relative), Cancelled);

        removed.EnsureSuccessStatusCode();
        (await _lucas.ReadAsync<ScanResponse>($"/codes/{_code}")).Should().BeOfType<UnknownCode>();
    }

    [Fact]
    public async Task Is_shown_at_once_when_we_already_have_its_photo()
    {
        await api.PhotographAsync(_beer);

        (await _adrien.ReadAsync<ScanResponse>($"/codes/{_code}")).Should().BeOfType<NotOwned>();
    }

    [Fact]
    public async Task Stays_written_ahead_when_the_admin_corrects_its_page()
    {
        using var admin = await api.CreateAdminClientAsync();
        using var corrected = await admin.PutAsJsonAsync(
            new Uri($"/admin/beers/{_beer.Value}", UriKind.Relative),
            new
            {
                name = "Postiche Soleil",
                brand = "Postiche",
                variant = "Soleil",
                style = "lager",
                color = "blonde",
                alcoholByVolume = 5.2,
            },
            Cancelled);

        corrected.EnsureSuccessStatusCode();
        (await api.FindBeerAsync(_beer))!.IsWrittenAhead.Should().BeTrue();
    }

    [Fact]
    public async Task Keeps_its_page_in_sight_of_the_others_during_the_check()
    {
        await FindAsync(_adrien);

        var beer = await _lucas.ReadAsync<BeerResponse>($"/api/beers/{_beer.Value}");

        (beer.Name, beer.IsChecked).Should().Be(("Postiche Lune", true));
    }

    [Fact]
    public async Task Says_on_its_page_that_nobody_found_it_yet()
    {
        (await IsToFindAsync()).Should().BeTrue();

        await FindAsync(_adrien);

        (await IsToFindAsync()).Should().BeFalse();

        async Task<bool> IsToFindAsync() =>
            (await _lucas.ReadAsync<BeerResponse>($"/api/beers/{_beer.Value}")).IsToFind;
    }

    [Fact]
    public async Task Can_be_another_beer_than_the_one_we_expected()
    {
        await FindAsync(_adrien);
        var right = await api.AddBeerAsync();

        using var claimed = await _adrien.PostAsJsonAsync(
            new Uri($"/codes/{_code}/claims", UriKind.Relative),
            new { beerId = right.Value },
            Cancelled);

        claimed.EnsureSuccessStatusCode();
        (await _adrien.ReadAsync<CollectionResponse>("/me/collection")).Beers.Select(beer => beer.Id)
            .Should().Equal(right.Value);
    }

    [Fact]
    public async Task Is_found_once_when_the_phone_sends_it_twice()
    {
        var form = FormOf(Guid.CreateVersion7());

        var answers = await Task.WhenAll(AddAsync(_adrien, form), AddAsync(_adrien, form));

        answers.Should().AllSatisfy(answer => answer.Beer.Id.Should().Be(_beer.Value));
        (await AdditionsAsync()).Should().ContainSingle();
    }

    [Fact]
    public async Task Is_found_by_one_of_two_members_who_arrive_together()
    {
        await Task.WhenAll(
            AddAsync(_adrien, FormOf(Guid.CreateVersion7())),
            AddAsync(_lucas, FormOf(Guid.CreateVersion7())));

        (await AdditionsAsync()).Should().ContainSingle();
    }

    [Fact]
    public async Task Warns_about_the_rules_the_first_time_only()
    {
        await FindAsync(_adrien);

        (await _adrien.ReadAsync<ScanResponse>($"/codes/{SampleCodes.Next().Value}"))
            .Should().Be(new UnknownCode(IsFirstAddition: false));
    }

    [Theory]
    [InlineData("approval", false)]
    [InlineData("rejection", true)]
    public async Task Settles_the_format_of_its_code_once_approved(string decision, bool isPicked)
    {
        await FindAsync(_adrien);

        await DecideAsync(decision);

        var code = await api.InDatabaseAsync(context =>
            context.BeerCodes.AsNoTracking().SingleAsync(known => known.BeerId == _beer, Cancelled));
        (code.Format, code.FormatPickedBy is not null).Should().Be((BeerFormat.Bottle33, isPicked));
    }

    private async Task DecideAsync(string decision)
    {
        using var admin = await api.CreateAdminClientAsync();
        var addition = (await AdditionsAsync()).Should().ContainSingle().Subject;
        using var decided = await admin.PutAsync(
            new Uri($"/admin/additions/{addition.Id.Value}/{decision}", UriKind.Relative),
            content: null,
            Cancelled);
        decided.EnsureSuccessStatusCode();
    }

    private Task<List<Addition>> AdditionsAsync() => api.InDatabaseAsync(context =>
        context.Additions.AsNoTracking().Where(sent => sent.BeerId == _beer).ToListAsync(Cancelled));

    private Task<NewBeer> FindAsync(HttpClient member) => AddAsync(member, FormOf(Guid.CreateVersion7()));

    private IReadOnlyDictionary<string, object> FormOf(Guid scan) =>
        SampleForms.Addition(scan, _code, name: "Postiche").With(("variant", "de la Lune"));

    private static async Task<NewBeer> AddAsync(HttpClient member, IReadOnlyDictionary<string, object> fields)
    {
        using var form = SampleForms.ContentOf(fields);
        using var added = await member.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);
        added.EnsureSuccessStatusCode();
        return (NewBeer)(await added.Content.ReadFromJsonAsync<ScanResponse>(ApiJson.Options, Cancelled))!;
    }
}
