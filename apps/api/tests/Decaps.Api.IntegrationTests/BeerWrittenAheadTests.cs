using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Api.Friends;
using Decaps.Api.Notifications;
using Decaps.Api.Reviews;
using Decaps.Api.Series;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Domain.Reviews;
using Decaps.Domain.Series;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;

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
        await ChangeAsync(change => change.SetProperty(beer => beer.IsWrittenAhead, true));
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
        await ChangeAsync(change => change.SetProperty(beer => beer.Name, name));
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
        (found.Discovered, found.Format, found.EarnedExperience).Should().Be((true, BeerFormat.Bottle33, 25));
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

        await RemoveAsync(_adrien);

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
    public async Task Keeps_what_we_wrote_out_of_its_page_until_it_is_found()
    {
        var brewery = await DescribeAsync();

        var toFind = await ReadPageAsync();
        await FindAsync(_adrien);
        var found = await ReadPageAsync();

        (toFind.IsToFind, toFind.Name, toFind.Style, toFind.Color, toFind.AlcoholByVolume)
            .Should().Be((true, "Postiche Lune", null, null, null));
        (toFind.Info!.Brewery!.Id, toFind.Info.Story).Should().Be((brewery.Value, null));
        (found.IsToFind, found.Style, found.Color, found.AlcoholByVolume)
            .Should().Be((false, BeerStyle.Abbey, BeerColor.Brown, 8.5m));
        found.Info!.Story!.English.Should().Be("Brewed on the dark side.");

        Task<BeerResponse> ReadPageAsync() => _lucas.ReadAsync<BeerResponse>($"/api/beers/{_beer.Value}");
    }

    [Fact]
    public async Task Keeps_what_we_wrote_from_the_visitors_until_it_is_found()
    {
        await DescribeAsync();
        using var visitor = api.CreateClient();

        var toFind = await ReadPageAsync();
        await FindAsync(_adrien);
        var found = await ReadPageAsync();

        (toFind.IsToFind, toFind.Name, toFind.Style, toFind.Color, toFind.AlcoholByVolume)
            .Should().Be((true, "Postiche Lune", null, null, null));
        (found.IsToFind, found.Style, found.Color, found.AlcoholByVolume)
            .Should().Be((false, BeerStyle.Abbey, BeerColor.Brown, 8.5m));

        Task<PublicBeerResponse> ReadPageAsync() =>
            visitor.ReadAsync<PublicBeerResponse>($"/api/beers/{_beer.Value}/public");
    }

    [Fact]
    public async Task Keeps_its_color_out_of_its_series_until_it_is_found()
    {
        var series = await WriteSeriesAsync();
        (await ReadInSeriesAsync()).Should().Be((true, null));

        await FindAsync(_adrien);

        (await ReadInSeriesAsync()).Should().Be((false, BeerColor.Brown));

        async Task<(bool IsToFind, BeerColor? Color)> ReadInSeriesAsync()
        {
            var beer = (await _lucas.ReadAsync<SeriesResponse[]>("/series"))
                .Single(shown => shown.Id == series.Value)
                .Beers.Single(shown => shown.Id == _beer.Value);
            return (beer.IsToFind, beer.Color);
        }
    }

    [Fact]
    public async Task Keeps_its_color_out_of_the_wishes_until_it_is_found()
    {
        using var wished = await _lucas.PutAsync(
            new Uri($"/me/wishes/{_beer.Value}", UriKind.Relative),
            content: null,
            Cancelled);
        wished.EnsureSuccessStatusCode();
        (await ReadWishAsync()).Should().Be((true, null));

        await FindAsync(_adrien);

        (await ReadWishAsync()).Should().Be((false, BeerColor.Brown));

        async Task<(bool IsToFind, BeerColor? Color)> ReadWishAsync()
        {
            var wish = (await _lucas.ReadAsync<WishedBeerResponse[]>("/me/wishes")).Should().ContainSingle().Subject;
            return (wish.IsToFind, wish.Color);
        }
    }

    [Fact]
    public async Task Keeps_its_facts_out_of_the_suggestions_until_it_is_found()
    {
        var name = $"Postiche {Guid.CreateVersion7().ToString("N")[^8..]}";
        await ChangeAsync(change => change
            .SetProperty(beer => beer.Name, name)
            .SetProperty(beer => beer.AlcoholByVolume, 0m));
        (await ReadSuggestionAsync()).Should().Be((true, null, null, true));

        await FindAsync(_adrien);

        (await ReadSuggestionAsync()).Should().Be((false, BeerColor.Brown, 0m, true));

        async Task<(bool IsToFind, BeerColor? Color, decimal? AlcoholByVolume, bool AlcoholFree)> ReadSuggestionAsync()
        {
            var beer = (await _lucas.ReadAsync<BeerSuggestionResponse[]>($"/beers?search={Uri.EscapeDataString(name)}"))
                .Single(suggested => suggested.Id == _beer.Value);
            return (beer.IsToFind, beer.Color, beer.AlcoholByVolume, beer.AlcoholFree);
        }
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
    public async Task Keeps_its_traits_out_of_a_scan_once_the_member_who_claimed_it_removed_it()
    {
        await DescribeAsync();
        var code = (await api.AddCodeAsync(await api.AddBeerAsync())).Value;
        await _adrien.ScanAsync(code);
        using var claimed = await _adrien.PostAsJsonAsync(
            new Uri($"/codes/{code}/claims", UriKind.Relative),
            new { beerId = _beer.Value },
            Cancelled);
        claimed.EnsureSuccessStatusCode();
        await RemoveAsync(_adrien);

        var scanned = (await _adrien.ReadAsync<ScanResponse>($"/codes/{code}")).Should().BeOfType<NotOwned>().Subject;

        scanned.CatalogBeer.Id.Should().Be(_beer.Value);
        scanned.CatalogBeer.IsToFind.Should().BeTrue();
        (scanned.NewTraits.Color, scanned.NewTraits.Style).Should().Be((null, null));
    }

    [Fact]
    public async Task Loses_its_color_in_the_notifications_once_it_is_to_find_again()
    {
        await FindAsync(_adrien);
        await DecideAsync("rejection");
        var name = $"Lucas{Guid.CreateVersion7().ToString("N")[^8..]}";
        using var lucas = await api.CreateMemberClientAsync(name: name);
        Username.TryCreate(name, out var username);
        var recipient = await api.InDatabaseAsync(context => context.Members
            .Where(member => member.Username == username)
            .Select(member => member.Id)
            .SingleAsync(Cancelled));
        await SaveAsync(ReceivedNotification.Of(
            new Notification.AdditionApproved(_beer, "Postiche"),
            recipient,
            DateTimeOffset.UtcNow));
        (await ReadNotifiedAsync()).Should().Be((false, BeerColor.Brown));

        await RemoveAsync(_adrien);

        (await ReadNotifiedAsync()).Should().Be((true, null));

        async Task<(bool IsToFind, BeerColor? Color)> ReadNotifiedAsync()
        {
            var beer = (await lucas.ReadAsync<NotificationResponse[]>("/me/notifications"))
                .Should().ContainSingle().Subject.Beer!;
            return (beer.IsToFind, beer.Color);
        }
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

    private async Task<BreweryId> DescribeAsync()
    {
        await ChangeAsync(change => change
            .SetProperty(beer => beer.Style, BeerStyle.Abbey)
            .SetProperty(beer => beer.AlcoholByVolume, 8.5m));
        var brewery = await api.AddBreweryAsync();
        await SaveAsync(new BeerInfo
        {
            BeerId = _beer,
            BreweryId = brewery,
            Story = Story.Tell("Brassée sur la face cachée.", "Brewed on the dark side."),
        });
        return brewery;
    }

    private async Task<SeriesId> WriteSeriesAsync()
    {
        var id = new SeriesId(Guid.CreateVersion7());
        await SaveAsync(BeerSeries.Compose(
            id,
            SeriesCategory.Theme,
            SeriesTitle.Name($"Les lunes {id.Value.ToString("N")[^12..]}", "The moons")!,
            story: null,
            [_beer, await api.AddBeerAsync()],
            DateTimeOffset.UtcNow)!);
        return id;
    }

    private Task<int> SaveAsync(object entity) => api.InDatabaseAsync(context =>
    {
        context.Add(entity);
        return context.SaveChangesAsync(Cancelled);
    });

    private Task<int> ChangeAsync(Action<UpdateSettersBuilder<Beer>> change) => api.InDatabaseAsync(context =>
        context.Beers.Where(beer => beer.Id == _beer).ExecuteUpdateAsync(change, Cancelled));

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

    private async Task RemoveAsync(HttpClient member)
    {
        using var removed = await member.DeleteAsync(new Uri($"/me/collection/{_beer.Value}", UriKind.Relative), Cancelled);
        removed.EnsureSuccessStatusCode();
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
