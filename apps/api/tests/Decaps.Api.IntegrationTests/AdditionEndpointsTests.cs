using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Additions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Api.Photos;
using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Reviews;
using Decaps.Infrastructure.Persistence;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class AdditionEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly Uri Codes = new("/codes", UriKind.Relative);

    private HttpClient _adrien = new();

    public async ValueTask InitializeAsync() => _adrien = await api.CreateMemberClientAsync();

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Adds_a_beer_that_only_has_a_name()
    {
        var code = NextCode();

        var answer = await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), code, name: " Canular  Cerise "));

        answer.GetProperty("outcome").GetString().Should().Be("newBeer");
        answer.GetProperty("format").GetString().Should().Be("bottle33");
        answer.GetProperty("earnedExperience").GetInt32().Should().Be(10);
        var beer = answer.GetProperty("beer");
        beer.GetProperty("name").GetString().Should().Be("Canular Cerise");
        foreach (var unknown in (string[])["brand", "variant", "color", "style", "alcoholByVolume"])
        {
            beer.GetProperty(unknown).ValueKind.Should().Be(JsonValueKind.Null);
        }
    }

    [Fact]
    public async Task Writes_on_the_beer_what_the_member_read_on_the_label()
    {
        var form = SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Turlupin Cerise")
            .With(("variant", " Cerise "), ("alcoholByVolume", "4.5"), ("origin", "Lille"));

        var beer = (await AddAsync(form)).GetProperty("beer");

        beer.GetProperty("variant").GetString().Should().Be("Cerise");
        beer.GetProperty("alcoholByVolume").GetDecimal().Should().Be(4.5m);
        (await SearchAsync("turlupin cerise")).Should().ContainSingle().Which.AlcoholByVolume.Should().Be(4.5m);
    }

    [Theory]
    [InlineData("alcoholByVolume", "strong")]
    [InlineData("alcoholByVolume", "101")]
    [InlineData("origin", "\u0007")]
    public async Task Refuses_a_label_that_makes_no_sense(string field, string value)
    {
        using var response = await SendAsync(
            SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise").With((field, value)));

        await ShouldRefuseAsync(response, HttpStatusCode.BadRequest, "unexpected");
        (await ReadCollectionAsync()).Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Shows_the_photo_to_the_member_who_took_it_only()
    {
        var photo = SamplePhotos.LossyWebp(900, 1600);
        var answer = await AddAsync(
            SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise", photo: photo));
        var address = answer.GetProperty("beer").GetProperty("ownPhotos")[0].GetProperty("address").GetString();

        using var mine = await _adrien.GetAsync(new Uri(address!, UriKind.Relative), TestContext.Current.CancellationToken);
        using var lucas = await api.CreateMemberClientAsync();
        using var theirs = await lucas.GetAsync(new Uri(address!, UriKind.Relative), TestContext.Current.CancellationToken);

        mine.Content.Headers.ContentType!.MediaType.Should().Be("image/webp");
        mine.Headers.CacheControl!.ToString().Should().Be("max-age=86400, private, immutable");
        (await mine.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken)).Should().Equal(photo);
        theirs.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Keeps_the_photo_without_the_place_where_it_was_taken()
    {
        var answer = await AddAsync(SampleForms.Addition(
            Guid.CreateVersion7(),
            NextCode(),
            name: "Canular Cerise",
            photo: SamplePhotos.JpegWithPlace(1200, 1600)));
        var address = answer.GetProperty("beer").GetProperty("ownPhotos")[0].GetProperty("address").GetString();

        var kept = await _adrien.GetByteArrayAsync(
            new Uri(address!, UriKind.Relative),
            TestContext.Current.CancellationToken);

        kept.Should().Equal(SamplePhotos.Jpeg(1200, 1600));
    }

    [Fact]
    public async Task Sends_the_photo_again_only_when_it_changed()
    {
        var added = await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise"));
        var beer = added.GetProperty("beer").GetProperty("id").GetGuid();
        var address = new Uri(added.GetProperty("beer").GetProperty("ownPhotos")[0].GetProperty("address").GetString()!, UriKind.Relative);
        using var first = await _adrien.GetAsync(address, TestContext.Current.CancellationToken);

        using var unchanged = await AskAgainAsync(address, first.Headers.ETag!);
        var newer = SamplePhotos.LossyWebp(900, 1600);
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), beerId: beer, photo: newer));
        using var changed = await AskAgainAsync(address, first.Headers.ETag!);

        unchanged.StatusCode.Should().Be(HttpStatusCode.NotModified);
        changed.StatusCode.Should().Be(HttpStatusCode.OK);
        (await changed.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken)).Should().Equal(newer);
    }

    [Fact]
    public async Task Gives_a_photo_a_new_address_when_the_member_takes_another()
    {
        var added = await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise"));
        var beer = added.GetProperty("beer").GetProperty("id").GetGuid();
        var address = OwnAddressIn(added);

        var again = await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), beerId: beer));
        using var former = await _adrien.GetAsync(new Uri(address!, UriKind.Relative), TestContext.Current.CancellationToken);

        OwnAddressIn(again).Should().NotBe(address);
        former.Headers.CacheControl!.ToString().Should().Be("no-cache, private");

        static string? OwnAddressIn(JsonElement answer) =>
            answer.GetProperty("beer").GetProperty("ownPhotos")[0].GetProperty("address").GetString();
    }

    [Fact]
    public async Task Hides_the_photo_of_a_rejected_addition()
    {
        var added = await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise"));
        var beer = new BeerId(added.GetProperty("beer").GetProperty("id").GetGuid());
        await InDatabaseAsync(context => context.Additions
            .Where(addition => addition.BeerId == beer)
            .ExecuteUpdateAsync(
                update => update.SetProperty(addition => addition.Status, ReviewStatus.Rejected),
                TestContext.Current.CancellationToken));

        (await ReadCollectionAsync()).Beers.Should().ContainSingle().Which.OwnPhotos.Should().BeEmpty();
    }

    [Fact]
    public async Task Lets_the_next_member_scan_the_code_without_the_photo_of_the_first()
    {
        var code = NextCode();
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), code, name: "Canular Cerise"));
        using var lucas = await api.CreateMemberClientAsync();

        using var response = await lucas.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code, format = (string?)null },
            TestContext.Current.CancellationToken);

        var answer = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        answer.GetProperty("outcome").GetString().Should().Be("newBeer");
        answer.GetProperty("beer").GetProperty("ownPhotos").GetArrayLength().Should().Be(0);
    }

    [Fact]
    public async Task Links_a_new_code_to_a_known_beer()
    {
        var answer = await AddAsync(
            SampleForms.Addition(Guid.CreateVersion7(), NextCode(), beerId: PostgresApiFixture.Blonde.Value));

        answer.GetProperty("beer").GetProperty("name").GetString().Should().Be("La Factice Blonde");
    }

    [Fact]
    public async Task Keeps_a_single_addition_when_the_phone_sends_it_twice()
    {
        var form = SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise");

        var first = await AddAsync(form);
        var second = await AddAsync(form);

        JsonElement.DeepEquals(second, first).Should().BeTrue();
        (await ReadCollectionAsync()).Beers.Should().ContainSingle();
    }

    [Fact]
    public async Task Keeps_a_single_addition_when_the_phone_sends_it_twice_at_once()
    {
        var form = SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise");

        var answers = await Task.WhenAll(AddAsync(form), AddAsync(form));

        answers.Select(answer => answer.GetProperty("outcome").GetString()).Should().Equal("newBeer", "newBeer");
        (await ReadCollectionAsync()).Beers.Should().ContainSingle().Which.OwnPhotos.Should().ContainSingle();
    }

    [Fact]
    public async Task Recognizes_its_own_addition_when_the_database_answer_got_lost()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise"));

        var outcomes = await SaveCodeOfAsync(PostgresApiFixture.Blonde, times: 2);

        outcomes.Should().Equal(AdditionOutcome.Added, AdditionOutcome.Added);
    }

    [Fact]
    public async Task Keeps_nothing_when_the_beer_leaves_the_catalog_during_the_addition()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise"));

        var outcomes = await SaveCodeOfAsync(new BeerId(Guid.CreateVersion7()), times: 1);

        outcomes.Should().Equal(AdditionOutcome.CodeTaken);
    }

    [Fact]
    public async Task Refuses_to_read_a_beer_name_that_was_corrupted()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise"));

        var read = () => InDatabaseAsync(context => context.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            await using var transaction = await context.Database.BeginTransactionAsync(TestContext.Current.CancellationToken);
            await context.Database.ExecuteSqlAsync($"UPDATE additions SET name = '?'", TestContext.Current.CancellationToken);
            return await LatestAsync(context);
        }));

        await read.Should().ThrowAsync<InvalidOperationException>().WithMessage("Invalid beer name in database: ?");
    }

    [Fact]
    public async Task Keeps_a_single_beer_when_two_members_add_the_same_code_together()
    {
        var code = NextCode();
        using var lucas = await api.CreateMemberClientAsync();

        var answers = await Task.WhenAll(
            AddAsync(SampleForms.Addition(Guid.CreateVersion7(), code, name: "Canular Cerise")),
            AddAsync(SampleForms.Addition(Guid.CreateVersion7(), code, name: "Cerise Canular"), lucas));

        answers.Select(answer => answer.GetProperty("beer").GetProperty("id").GetGuid()).Distinct().Should().ContainSingle();
        (await InDatabaseAsync(context => context.Additions.CountAsync(
            addition => addition.Gtin == SampleCodes.Of(code),
            TestContext.Current.CancellationToken))).Should().Be(1);
    }

    [Theory]
    [InlineData("02000000000016", "Canular Cerise", "bottle33", 1600, "invalidGtin")]
    [InlineData(null, "?", "bottle33", 1600, "invalidBeerName")]
    [InlineData(null, "Canular Cerise", "bottle33", 1601, "invalidPhoto")]
    [InlineData(null, "Canular Cerise", "Bottle33", 1600, "unexpected")]
    [InlineData(null, "Canular Cerise", "8", 1600, "unexpected")]
    public async Task Says_what_is_wrong(string? gtin, string name, string format, int height, string code)
    {
        using var response = await SendAsync(SampleForms.Addition(
            Guid.CreateVersion7(),
            gtin ?? NextCode(),
            name,
            format: format,
            photo: SamplePhotos.Jpeg(900, height)));

        await ShouldRefuseAsync(response, HttpStatusCode.BadRequest, code);
        (await ReadCollectionAsync()).Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_an_empty_scan_number()
    {
        using var response = await SendAsync(SampleForms.Addition(Guid.Empty, NextCode(), "Canular Cerise"));

        await ShouldRefuseAsync(response, HttpStatusCode.BadRequest, "unexpected");
    }

    [Theory]
    [InlineData("019b4f00-0000-7000-8000-00000000ffff")]
    [InlineData("not a beer")]
    public async Task Refuses_a_beer_that_does_not_exist(string beer)
    {
        var form = SampleForms.Addition(Guid.CreateVersion7(), NextCode()).With(("beerId", beer));

        using var response = await SendAsync(form);

        await ShouldRefuseAsync(response, HttpStatusCode.NotFound, "unknownBeer");
    }

    [Fact]
    public async Task Refuses_a_request_without_a_form_or_without_a_photo()
    {
        using var json = await _adrien.PostAsJsonAsync(Codes, new { gtin = NextCode() }, TestContext.Current.CancellationToken);
        var incomplete = new Dictionary<string, object>(
            SampleForms.Addition(Guid.CreateVersion7(), NextCode(), "Canular Cerise"),
            StringComparer.Ordinal);
        incomplete.Remove("photo");
        using var form = await SendAsync(incomplete);

        json.StatusCode.Should().Be(HttpStatusCode.UnsupportedMediaType);
        form.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Refuses_a_form_too_heavy_or_cut_on_the_way()
    {
        using var heavy = await SendAsync(SampleForms.Addition(
            Guid.CreateVersion7(),
            NextCode(),
            "Canular Cerise",
            photo: SamplePhotos.Jpeg(1200, 1600, SentPhotos.MaximumWeight)));
        using var cut = new StringContent("--b\r\nContent-Disposition: form-data; name=\"gtin\"\r\n\r\n02");
        cut.Headers.ContentType = MediaTypeHeaderValue.Parse("multipart/form-data; boundary=b");
        using var response = await _adrien.PostAsync(Codes, cut, TestContext.Current.CancellationToken);

        await ShouldRefuseAsync(heavy, HttpStatusCode.BadRequest, "unexpected");
        await ShouldRefuseAsync(response, HttpStatusCode.BadRequest, "unexpected");
    }

    [Fact]
    public async Task Refuses_an_empty_request()
    {
        using var response = await _adrien.PostAsync(Codes, content: null, TestContext.Current.CancellationToken);

        await ShouldRefuseAsync(response, HttpStatusCode.BadRequest, "unexpected");
    }

    [Fact]
    public async Task Stops_after_the_additions_of_a_day()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise"));
        await FillTheDayAsync(leaving: 1);

        using var response = await SendAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), "Canular Cerise"));

        await ShouldRefuseAsync(response, HttpStatusCode.TooManyRequests, "tooManyAdditions");
    }

    [Fact]
    public async Task Waits_for_the_other_addition_of_the_member_before_counting()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Canular Cerise"));
        await FillTheDayAsync(leaving: 2);
        var photos = api.Photos.Photos.Count;

        using var response = await SendDuringAnotherAdditionAsync(
            SampleForms.Addition(Guid.CreateVersion7(), NextCode(), "Canular Cerise"));

        await ShouldRefuseAsync(response, HttpStatusCode.TooManyRequests, "tooManyAdditions");
        api.Photos.Photos.Count.Should().Be(photos);
    }

    [Fact]
    public async Task Keeps_the_photo_of_an_addition_out_of_what_the_night_erases()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), "Canular Cerise"));

        var photo = await InDatabaseAsync(async context => (await LatestAsync(context)).Photo);
        var announced = await InDatabaseAsync(context =>
            context.ProfilePhotos.Select(waiting => waiting.Name).ToListAsync(TestContext.Current.CancellationToken));
        announced.Should().NotContain(photo!.Value);
    }

    [Fact]
    public async Task Keeps_the_photo_of_the_back_without_its_place_nor_what_the_night_erases()
    {
        await AddAsync(SampleForms.Addition(
            Guid.CreateVersion7(),
            NextCode(),
            "Canular Cerise",
            backPhoto: SamplePhotos.JpegWithPlace(900, 1600)));

        var photo = (await InDatabaseAsync(LatestAsync)).BackPhoto!.Value;
        api.Photos.Photos[photo].Content.ToArray().Should().Equal(SamplePhotos.Jpeg(900, 1600));
        (await InDatabaseAsync(context => context.ProfilePhotos.AnyAsync(
            waiting => waiting.Name == photo,
            TestContext.Current.CancellationToken))).Should().BeFalse();
    }

    [Fact]
    public async Task Refuses_a_photo_of_the_back_that_is_not_a_photo()
    {
        using var response = await SendAsync(SampleForms.Addition(
            Guid.CreateVersion7(),
            NextCode(),
            "Canular Cerise",
            backPhoto: [1, 2, 3]));

        await ShouldRefuseAsync(response, HttpStatusCode.BadRequest, "invalidPhoto");
        (await ReadCollectionAsync()).Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_the_photo_of_a_refused_addition_to_the_night()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), "Canular Cerise"));
        var before = await InDatabaseAsync(context => context.ProfilePhotos.CountAsync(TestContext.Current.CancellationToken));
        await FillTheDayAsync(leaving: 2);

        using var response = await SendDuringAnotherAdditionAsync(
            SampleForms.Addition(Guid.CreateVersion7(), NextCode(), "Canular Cerise"));

        (await InDatabaseAsync(context => context.ProfilePhotos.CountAsync(TestContext.Current.CancellationToken)))
            .Should().Be(before + 1);
    }

    [Theory]
    [InlineData("eloise")]
    [InlineData("ÉLOÏSE")]
    [InlineData("brune élo")]
    public async Task Suggests_a_beer_whatever_its_accents_its_case_and_the_order_of_the_words(string typed)
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Éloïse Brune"));

        var suggestions = await SearchAsync(typed);

        suggestions.Select(beer => beer.Name).Should().Contain("Éloïse Brune");
    }

    [Theory]
    [InlineData("%%")]
    [InlineData("cette bière n'existe pas")]
    [InlineData("a")]
    public async Task Suggests_nothing_when_nothing_matches(string typed) =>
        (await SearchAsync(typed)).Should().BeEmpty();

    [Theory]
    [InlineData("kloug d’orge", "Kloug d'Orge")]
    [InlineData("vloum d'orge", "Vloum d’Orge")]
    [InlineData("74 gloum", "7.4 Gloum")]
    [InlineData("9,1 frizz", "9.1 Frizz")]
    [InlineData("5-splaf", "5 Splaf")]
    public async Task Finds_a_beer_whatever_its_punctuation(string typed, string name)
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: name));

        (await SearchAsync(typed)).Select(beer => beer.Name).Should().Equal(name);
    }

    [Fact]
    public async Task Suggests_first_the_beer_that_starts_with_what_is_typed()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "La Zythos"));
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Zythos Blonde"));

        (await SearchAsync("zythos")).Select(beer => beer.Name).Should().Equal("Zythos Blonde", "La Zythos");
    }

    [Fact]
    public async Task Finds_the_beers_whose_whole_name_is_typed_after_those_that_hold_everything()
    {
        foreach (var name in (string[])["Wiblo", "Wiblo Ruby", "Wiblo Ruby Royale", "Wiblo Blonde"])
        {
            await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: name));
        }

        (await SearchAsync("wiblo ruby")).Select(beer => beer.Name)
            .Should().Equal("Wiblo Ruby", "Wiblo Ruby Royale", "Wiblo");
        (await SearchAsync("wiblo ruby 75 cl")).Select(beer => beer.Name).Should().Equal("Wiblo Ruby", "Wiblo");
    }

    [Fact]
    public async Task Suggests_every_beer_of_the_brand_that_is_named()
    {
        foreach (var variant in (string[])["Blonde", "Ambrée", "Brune", "Cerise", "Triple", "Hiver"])
        {
            await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: $"Grümpf {variant}"));
        }

        await InDatabaseAsync(context => context.Beers
            .Where(beer => beer.Name.StartsWith("Grümpf"))
            .ExecuteUpdateAsync(
                change => change.SetProperty(beer => beer.Brand, "Grümpf"),
                TestContext.Current.CancellationToken));

        (await SearchAsync("grümpf", wholeBrand: true)).Should().HaveCount(6);
        (await SearchAsync("grumpf blonde", wholeBrand: true)).Select(beer => beer.Name).Should().Equal(
            "Grümpf Blonde", "Grümpf Ambrée", "Grümpf Brune", "Grümpf Cerise", "Grümpf Hiver", "Grümpf Triple");
        (await SearchAsync("Grumpf Classique", wholeBrand: true)).Should().HaveCount(6);
        (await SearchAsync("Grumpf Classique")).Should().BeEmpty();
    }

    [Fact]
    public async Task Suggests_no_beer_with_alcohol_for_one_without()
    {
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Pouet Blonde")
            .With(("alcoholByVolume", "5.5")));
        await AddAsync(SampleForms.Addition(Guid.CreateVersion7(), NextCode(), name: "Pouet Blonde Sans Alcool"));

        (await SearchAsync("pouet blonde")).Select(beer => (beer.Name, beer.AlcoholFree))
            .Should().Equal(("Pouet Blonde", false), ("Pouet Blonde Sans Alcool", true));
        (await SearchAsync("pouet blonde 0,0 %")).Select(beer => beer.Name).Should().Equal("Pouet Blonde Sans Alcool");
        (await SearchAsync("pouet", alcoholFree: true)).Select(beer => beer.Name).Should().Equal("Pouet Blonde Sans Alcool");
        (await SearchAsync("pouet", alcoholFree: false)).Select(beer => beer.Name).Should().Equal("Pouet Blonde");
    }

    private static Task<Addition> LatestAsync(DecapsDbContext context) =>
        context.Additions.OrderBy(addition => addition.AddedAt).LastAsync(TestContext.Current.CancellationToken);

    private static Addition AnotherOf(Addition addition) => Addition.OfNewCode(
        new Submission(addition.MemberId!.Value, addition.Gtin, addition.Format, addition.Photo!.Value, addition.AddedAt),
        PostgresApiFixture.Blonde);

    private Task<int> FillTheDayAsync(int leaving) =>
        InDatabaseAsync(async context =>
        {
            var count = OpeningWeek.Raise(AdditionLimit.Daily, DateTimeOffset.UtcNow) - leaving;
            var latest = await LatestAsync(context);
            context.Additions.AddRange(Enumerable.Range(0, count).Select(_ => AnotherOf(latest)));
            return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });

    private async Task<HttpResponseMessage> AskAgainAsync(Uri address, EntityTagHeaderValue known)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, address);
        request.Headers.IfNoneMatch.Add(known);
        return await _adrien.SendAsync(request, TestContext.Current.CancellationToken);
    }

    private static string NextCode() => SampleCodes.Next().Value;

    private static async Task ShouldRefuseAsync(HttpResponseMessage response, HttpStatusCode status, string code)
    {
        response.StatusCode.Should().Be(status);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        problem.GetProperty("code").GetString().Should().Be(code);
    }

    private async Task<BeerSuggestionResponse[]> SearchAsync(string typed, bool? alcoholFree = null, bool wholeBrand = false) =>
        (await _adrien.GetFromJsonAsync<BeerSuggestionResponse[]>(
            new Uri($"/beers?search={Uri.EscapeDataString(typed)}{(alcoholFree is null ? "" : $"&alcoholFree={alcoholFree}")}{(wholeBrand ? "&wholeBrand=true" : "")}", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;

    private async Task<CollectionResponse> ReadCollectionAsync() =>
        (await _adrien.GetFromJsonAsync<CollectionResponse>(
            new Uri("/me/collection", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;

    private async Task<HttpResponseMessage> SendAsync(IReadOnlyDictionary<string, object> form, HttpClient? client = null)
    {
        using var content = SampleForms.ContentOf(form);
        return await (client ?? _adrien).PostAsync(Codes, content, TestContext.Current.CancellationToken);
    }

    private Task<AdditionOutcome[]> SaveCodeOfAsync(BeerId beer, int times) => InDatabaseAsync(async context =>
    {
        var latest = await LatestAsync(context);
        var code = SampleCodes.Next();
        var submission = new Submission(latest.MemberId!.Value, code, latest.Format, latest.Photo!.Value, DateTimeOffset.UtcNow);
        var addition = Addition.OfNewCode(submission, beer);
        var limit = AdditionLimit.Of(submission.Member, DateTimeOffset.UtcNow);
        var store = new EfAdditionStore(context, TimeProvider.System);
        var outcomes = new AdditionOutcome[times];
        for (var attempt = 0; attempt < times; attempt++)
        {
            outcomes[attempt] = await store.AddUnlessTooManyAsync(
                addition,
                BeerCode.Of(code, beer, latest.Format, volumeCentiliters: null),
                newBeer: null,
                limit,
                TestContext.Current.CancellationToken);
        }

        return outcomes;
    });

    private Task<HttpResponseMessage> SendDuringAnotherAdditionAsync(IReadOnlyDictionary<string, object> form) =>
        InDatabaseAsync(context => context.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            await using var transaction = await context.Database.BeginTransactionAsync(TestContext.Current.CancellationToken);
            var latest = await LatestAsync(context);
            await context.Database.ExecuteSqlAsync(
                $"SELECT 1 FROM members WHERE id = {latest.MemberId!.Value.Value} FOR NO KEY UPDATE",
                TestContext.Current.CancellationToken);
            context.Add(AnotherOf(latest));
            await context.SaveChangesAsync(TestContext.Current.CancellationToken);

            var sending = SendAsync(form);
            await Task.WhenAny(sending, Task.Delay(TimeSpan.FromSeconds(1), TestContext.Current.CancellationToken));
            await transaction.CommitAsync(TestContext.Current.CancellationToken);
            return await sending;
        }));

    private async Task<JsonElement> AddAsync(IReadOnlyDictionary<string, object> form, HttpClient? client = null)
    {
        using var response = await SendAsync(form, client);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        return await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
    }

    private async Task<TResult> InDatabaseAsync<TResult>(Func<DecapsDbContext, Task<TResult>> act)
    {
        using var scope = api.CreateScope();
        return await act(scope.ServiceProvider.GetRequiredService<DecapsDbContext>());
    }
}
