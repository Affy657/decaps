using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Members;
using Decaps.Application.Beers;
using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Reviews;
using Decaps.Infrastructure.Members;
using Decaps.Infrastructure.Persistence;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Decaps.Api.IntegrationTests;

public sealed class CatalogAdminTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static int s_codeCount = 1000;

    private HttpClient _admin = new();

    public async ValueTask InitializeAsync() => _admin = await api.CreateAdminClientAsync();

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Tells_the_app_who_is_an_admin()
    {
        using var member = await api.CreateMemberClientAsync();

        (await ReadProfileAsync(_admin)).IsAdmin.Should().BeTrue();
        (await ReadProfileAsync(member)).IsAdmin.Should().BeFalse();
    }

    [Fact]
    public void Refuses_an_admin_whose_email_is_mistyped()
    {
        using var scope = api.CreateScope();
        var hasher = scope.ServiceProvider.GetRequiredService<IIdentityHasher>();

        var read = () => new ConfiguredAdminList(Options.Create(new AdminOptions { Emails = ["adrien"] }), hasher);

        read.Should().Throw<InvalidOperationException>().WithMessage("An email of the admin list is not valid.");
    }

    [Fact]
    public async Task Corrects_a_beer()
    {
        var beer = await api.AddBeerAsync();
        var photo = await api.PhotographAsync(beer);

        var answer = await SendAsync(HttpMethod.Put, $"/admin/beers/{beer.Value}", new
        {
            name = " Postiche Soleil ",
            brand = "Postiche",
            variant = "Soleil",
            style = "lager",
            color = "blonde",
            alcoholByVolume = 5.2,
        });

        answer.Should().Be(HttpStatusCode.NoContent);
        (await FindBeerAsync(beer)).Should().BeEquivalentTo(new
        {
            Id = beer,
            Name = "Postiche Soleil",
            Brand = "Postiche",
            Variant = "Soleil",
            Style = BeerStyle.Lager,
            Color = BeerColor.Blonde,
            AlcoholByVolume = 5.2m,
            MainPhoto = photo,
        });
    }

    [Fact]
    public async Task Accepts_a_beer_without_alcohol()
    {
        var beer = await api.AddBeerAsync();

        var answer = await SendAsync(HttpMethod.Put, $"/admin/beers/{beer.Value}", new
        {
            name = "Postiche Sobre",
            brand = "Postiche",
            variant = "Sobre",
            style = "lager",
            color = "blonde",
            alcoholByVolume = 0,
        });

        answer.Should().Be(HttpStatusCode.NoContent);
        (await _admin.ReadAsync<CatalogBeerResponse>($"/admin/beers/{beer.Value}")).AlcoholByVolume.Should().Be(0);
    }

    [Theory]
    [InlineData(" ", 5.0)]
    [InlineData("Postiche Soleil", -0.1)]
    [InlineData("Postiche Soleil", 100.1)]
    [InlineData("Postiche Soleil", 5.25)]
    public async Task Refuses_a_correction_that_makes_no_sense(string name, double alcoholByVolume)
    {
        var beer = await api.AddBeerAsync();

        var answer = await SendAsync(HttpMethod.Put, $"/admin/beers/{beer.Value}", new
        {
            name,
            brand = "Postiche",
            variant = "Soleil",
            style = (string?)null,
            color = "blonde",
            alcoholByVolume,
        });

        answer.Should().Be(HttpStatusCode.BadRequest);
        (await FindBeerAsync(beer))!.Name.Should().Be("Postiche Lune");
    }

    [Fact]
    public async Task Moves_a_code_to_its_beer_and_leaves_the_collections_alone()
    {
        var (wrong, right) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        var code = await api.AddCodeAsync(wrong);
        using var member = await api.CreateMemberClientAsync();
        await ScanAsync(member, code);

        var answer = await SendAsync(
            HttpMethod.Put,
            $"/admin/codes/{code}",
            new { beer = right.Value, isPack = false, format = "bottle33", volumeCentiliters = 35.5 });

        answer.Should().Be(HttpStatusCode.NoContent);
        var stored = await FindCodeAsync(code);
        stored.Should().Be(BeerCode.Of(code, right, BeerFormat.Bottle33, 35.5m));
        (await CollectedAsync()).Should().Contain(collected => collected.BeerId == wrong);
    }

    [Fact]
    public async Task Corrects_the_format_in_the_collections_that_the_code_filled()
    {
        var beer = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(beer);
        using var member = await api.CreateMemberClientAsync();
        await ScanAsync(member, code);

        await SendAsync(
            HttpMethod.Put,
            $"/admin/codes/{code}",
            new { beer = beer.Value, isPack = false, format = "bottle33", volumeCentiliters = 33 });

        (await CollectedAsync()).Should().ContainSingle(collected => collected.BeerId == beer)
            .Which.Formats.Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Bottle33);
    }

    [Fact]
    public async Task Shows_the_whole_entry_with_its_codes()
    {
        var beer = await api.AddBeerAsync();
        var (first, pack) = (await api.AddCodeAsync(beer), await api.AddCodeAsync(beer));
        await SendAsync(
            HttpMethod.Put,
            $"/admin/codes/{pack}",
            new { beer = beer.Value, isPack = true, format = (string?)null, volumeCentiliters = (decimal?)null });
        using var member = await api.CreateMemberClientAsync();
        await ScanAsync(member, first, "bottle33");

        var entry = await _admin.ReadAsync<CatalogBeerResponse>($"/admin/beers/{beer.Value}");

        entry.Should().BeEquivalentTo(new
        {
            Id = beer.Value,
            Name = "Postiche Lune",
            Brand = "Postiche",
            Variant = "Lune",
            Style = (BeerStyle?)null,
            Color = BeerColor.Brown,
            AlcoholByVolume = (decimal?)null,
            CatalogPhoto = (object?)null,
            MemberCount = 1,
            ToCheck = false,
        });
        entry.Codes.Should().Equal(
            new CatalogCodeResponse(first.Value, IsPack: false, BeerFormat.Bottle33, VolumeCentiliters: null),
            new CatalogCodeResponse(pack.Value, IsPack: true, Format: null, VolumeCentiliters: null));
    }

    [Theory]
    [InlineData("/admin/beers")]
    [InlineData("/admin/beers?search=")]
    [InlineData("/admin/beers?search=%20")]
    public async Task Lists_the_whole_catalog_by_name_without_a_search(string address)
    {
        var last = await api.AddBeerAsync();
        var first = await api.AddBeerAsync();
        await SendAsync(HttpMethod.Put, $"/admin/beers/{first.Value}", new
        {
            name = "Épate Blonde",
            brand = "Épate",
            variant = "Blonde",
            style = (string?)null,
            color = "blonde",
            alcoholByVolume = (double?)null,
        });
        for (var added = 0; added < 50; added++)
        {
            await api.AddBeerAsync();
        }

        var beers = (await _admin.ReadAsync<CatalogEntryResponse[]>(address)).Select(beer => beer.Id).ToList();

        beers.Should().HaveCountGreaterThan(51).And.Contain(last.Value);
        beers.IndexOf(first.Value).Should().BeLessThan(beers.IndexOf(last.Value));
    }

    [Fact]
    public async Task Finds_no_beer_when_the_search_cannot_be_a_name()
    {
        await api.AddBeerAsync();

        (await _admin.ReadAsync<CatalogEntryResponse[]>($"/admin/beers?search={new string('a', 500)}")).Should().BeEmpty();
    }

    [Fact]
    public async Task Changes_the_photo_of_a_beer()
    {
        var beer = await api.AddBeerAsync();
        var (small, large) = (SamplePhotos.Jpeg(120, 320), SamplePhotos.Jpeg(360, 960));

        (await SendPhotoAsync(beer, small, large)).Should().Be(HttpStatusCode.NoContent);

        var photo = (await _admin.ReadAsync<CatalogBeerResponse>($"/admin/beers/{beer.Value}")).CatalogPhoto!;
        using var visitor = api.CreateClient();
        (await visitor.GetByteArrayAsync(new Uri(photo.Small, UriKind.Relative), TestContext.Current.CancellationToken))
            .Should().Equal(small);
        (await visitor.GetByteArrayAsync(new Uri(photo.Large, UriKind.Relative), TestContext.Current.CancellationToken))
            .Should().Equal(large);
    }

    [Fact]
    public async Task Stores_no_photo_that_no_beer_can_show()
    {
        var (small, large) = (SamplePhotos.Jpeg(120, 320), SamplePhotos.Jpeg(360, 960));
        var beer = await api.AddBeerAsync();
        var stored = api.Photos.Photos.Count;

        (await SendPhotoAsync(new BeerId(Guid.CreateVersion7()), small, large)).Should().Be(HttpStatusCode.NotFound);
        (await SendPhotoAsync(beer, large, large)).Should().Be(HttpStatusCode.BadRequest);
        (await SendPhotoAsync(beer, small, [1, 2, 3])).Should().Be(HttpStatusCode.BadRequest);

        api.Photos.Photos.Should().HaveCount(stored);
        (await FindBeerAsync(beer))!.Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Detaches_a_code_and_leaves_the_collections_alone()
    {
        var beer = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(beer);
        using var member = await api.CreateMemberClientAsync();
        await ScanAsync(member, code);

        (await SendAsync(HttpMethod.Delete, $"/admin/codes/{code}")).Should().Be(HttpStatusCode.NoContent);
        (await SendAsync(HttpMethod.Delete, $"/admin/codes/{code}")).Should().Be(HttpStatusCode.NotFound);
        (await SendAsync(HttpMethod.Delete, "/admin/codes/123")).Should().Be(HttpStatusCode.BadRequest);

        (await FindCodeAsync(code)).Should().BeNull();
        (await CollectedAsync()).Should().Contain(collected => collected.BeerId == beer);
        using var scanned = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code.Value, format = "can50" },
            TestContext.Current.CancellationToken);
        (await scanned.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken))
            .GetProperty("outcome").GetString().Should().Be("unknownCode");
    }

    [Fact]
    public async Task Settles_what_waited_on_a_code_that_is_detached()
    {
        var beer = await api.AddBeerAsync();
        var addition = await api.AddAdditionAsync(beer);
        var claim = await api.AddClaimAsync(beer);
        var (added, claimed) = await api.InDatabaseAsync(async context => (
            await context.Additions.Where(waiting => waiting.Id == addition)
                .Select(waiting => waiting.Gtin).SingleAsync(TestContext.Current.CancellationToken),
            await context.CodeClaims.Where(waiting => waiting.Id == claim)
                .Select(waiting => waiting.Gtin).SingleAsync(TestContext.Current.CancellationToken)));
        await api.InDatabaseAsync(context =>
        {
            context.BeerCodes.Add(BeerCode.Of(added, beer, BeerFormat.Can50, volumeCentiliters: null));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });

        await SendAsync(HttpMethod.Delete, $"/admin/codes/{added}");
        await SendAsync(HttpMethod.Delete, $"/admin/codes/{claimed}");

        var statuses = await api.InDatabaseAsync(async context => (
            await context.Additions.Where(settled => settled.Id == addition)
                .Select(settled => settled.Status).SingleAsync(TestContext.Current.CancellationToken),
            await context.CodeClaims.Where(settled => settled.Id == claim)
                .Select(settled => settled.Status).SingleAsync(TestContext.Current.CancellationToken)));
        statuses.Should().Be((ReviewStatus.Rejected, ReviewStatus.Rejected));
    }

    [Fact]
    public async Task Turns_a_code_into_a_pack()
    {
        var code = await api.AddCodeAsync(await api.AddBeerAsync());

        var answer = await SendAsync(
            HttpMethod.Put,
            $"/admin/codes/{code}",
            new { beer = (Guid?)null, isPack = true, format = (string?)null, volumeCentiliters = (decimal?)null });

        answer.Should().Be(HttpStatusCode.NoContent);
        (await FindCodeAsync(code)).Should().Be(BeerCode.OfPack(code, beer: null));
    }

    [Theory]
    [InlineData(false, null, null)]
    [InlineData(true, "can50", null)]
    [InlineData(true, null, 50.0)]
    [InlineData(false, "can50", 0.0)]
    [InlineData(false, "can50", 0.04)]
    public async Task Refuses_a_code_that_cannot_exist(bool isPack, string? format, double? volumeCentiliters)
    {
        var beer = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(beer);
        var target = isPack || format is not null ? beer.Value : (Guid?)null;

        var answer = await SendAsync(
            HttpMethod.Put,
            $"/admin/codes/{code}",
            new { beer = target, isPack, format, volumeCentiliters });

        answer.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Keeps_a_photo_when_two_beers_become_one()
    {
        var (kept, duplicate, photographed) = (await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync());
        var photo = await api.PhotographAsync(duplicate);
        await api.PhotographAsync(photographed);

        await MergeAsync(kept, duplicate);
        await MergeAsync(kept, photographed);

        (await FindBeerAsync(kept))!.MainPhoto.Should().Be(photo);
    }

    [Fact]
    public async Task Merges_two_beers_without_losing_the_beer_of_anyone()
    {
        var (kept, duplicate) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        var (keptCode, duplicateCode) = (await api.AddCodeAsync(kept), await api.AddCodeAsync(duplicate));
        using var both = await api.CreateMemberClientAsync();
        await ScanAsync(both, keptCode);
        await ScanAsync(both, duplicateCode, "bottle33");
        using var onlyDuplicate = await api.CreateMemberClientAsync();
        await ScanAsync(onlyDuplicate, duplicateCode);

        var answer = await MergeAsync(kept, duplicate);

        answer.Should().Be(HttpStatusCode.NoContent);
        (await FindBeerAsync(duplicate)).Should().BeNull();
        (await FindCodeAsync(duplicateCode))!.BeerId.Should().Be(kept);
        var collected = await CollectedAsync();
        collected.Should().NotContain(beer => beer.BeerId == duplicate);
        collected.Where(beer => beer.BeerId == kept).Select(beer => beer.Formats.Count).Should().BeEquivalentTo([2, 1]);
        collected.Where(beer => beer.BeerId == kept).SelectMany(beer => beer.Formats).Should().HaveCount(3);
    }

    [Fact]
    public async Task Changes_nothing_when_a_merge_is_refused()
    {
        var (kept, duplicate) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await api.AddNewBeerToCheckAsync(kept);
        using var scope = api.CreateScope();

        var answer = await scope.ServiceProvider.GetRequiredService<ICatalogEditor>()
            .MergeAsync(kept, duplicate, TestContext.Current.CancellationToken);

        answer.Should().Be(CatalogChange.BeerToCheck);
        scope.ServiceProvider.GetRequiredService<DecapsDbContext>().ChangeTracker.HasChanges().Should().BeFalse();
    }

    [Fact]
    public async Task Refuses_to_merge_a_beer_without_alcohol_into_one_with()
    {
        var (strong, free) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await api.InDatabaseAsync(context => context.Beers
            .Where(known => known.Id == free)
            .ExecuteUpdateAsync(
                change => change.SetProperty(known => known.Name, "Canular Sans Alcool"),
                TestContext.Current.CancellationToken));

        (await MergeAsync(strong, free)).Should().Be(HttpStatusCode.Conflict);
        using var refusal = await _admin.PostAsJsonAsync(
            new Uri("/admin/beers/merge", UriKind.Relative),
            new { kept = free.Value, duplicate = strong.Value },
            TestContext.Current.CancellationToken);
        (await refusal.Content.ReadAsStringAsync(TestContext.Current.CancellationToken))
            .Should().Contain("\"code\":\"onlyOneAlcoholFree\"");

        (await FindBeerAsync(strong)).Should().NotBeNull();
        (await FindBeerAsync(free)).Should().NotBeNull();
    }

    [Fact]
    public async Task Merges_while_members_scan_the_duplicate()
    {
        var (kept, duplicate) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        var code = await api.AddCodeAsync(duplicate);
        using var member = await api.CreateMemberClientAsync();

        var scans = Enumerable.Range(0, 8).Select(_ => ScanAsync(member, code));
        var merge = MergeAsync(kept, duplicate);
        await Task.WhenAll(scans);

        (await merge).Should().Be(HttpStatusCode.NoContent);
        (await CollectedAsync()).Should().ContainSingle(beer => beer.BeerId == kept)
            .Which.Formats.Should().ContainSingle();
    }

    [Fact]
    public async Task Does_not_merge_a_beer_with_itself()
    {
        var beer = await api.AddBeerAsync();

        (await MergeAsync(beer, beer)).Should().Be(HttpStatusCode.BadRequest);
        (await FindBeerAsync(beer)).Should().NotBeNull();
    }

    [Fact]
    public async Task Deletes_a_beer_with_its_codes_and_from_the_collections()
    {
        var beer = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(beer);
        using var member = await api.CreateMemberClientAsync();
        await ScanAsync(member, code);

        var answer = await SendAsync(HttpMethod.Delete, $"/admin/beers/{beer.Value}");

        answer.Should().Be(HttpStatusCode.NoContent);
        (await FindBeerAsync(beer)).Should().BeNull();
        (await FindCodeAsync(code)).Should().BeNull();
        (await CollectedAsync()).Should().NotContain(collected => collected.BeerId == beer);
    }

    [Fact]
    public async Task Remembers_the_packs_of_a_beer_that_is_deleted()
    {
        var beer = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(beer);
        var pack = new { beer = beer.Value, isPack = true, format = (string?)null, volumeCentiliters = (double?)null };
        (await SendAsync(HttpMethod.Put, $"/admin/codes/{code}", pack)).Should().Be(HttpStatusCode.NoContent);

        await SendAsync(HttpMethod.Delete, $"/admin/beers/{beer.Value}");

        (await FindCodeAsync(code)).Should().Be(BeerCode.OfPack(code, null));
    }

    [Fact]
    public async Task Keeps_a_code_that_moves_away_while_its_beer_is_deleted()
    {
        for (var round = 0; round < 20; round++)
        {
            var (deleted, kept) = (await api.AddBeerAsync(), await api.AddBeerAsync());
            var code = await api.AddCodeAsync(deleted);

            var move = MoveCodeAsync(code, kept);
            var deletion = SendAsync(HttpMethod.Delete, $"/admin/beers/{deleted.Value}");
            await Task.WhenAll(move, deletion);

            (await deletion).Should().Be(HttpStatusCode.NoContent);
            (await FindCodeAsync(code) is not null).Should().Be(await move == HttpStatusCode.NoContent);
        }
    }

    [Fact]
    public async Task Counts_a_scan_once_when_its_code_moves_before_it_is_sent_again()
    {
        var (first, second) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        var code = await api.AddCodeAsync(first);
        using var member = await api.CreateMemberClientAsync();
        var scan = Guid.CreateVersion7();
        await ScanAsync(member, code, scan: scan);
        await MoveCodeAsync(code, second);

        await ScanAsync(member, code, scan: scan);

        var beers = (await CollectedAsync()).Select(beer => beer.BeerId);
        beers.Should().Contain(first).And.NotContain(second);
    }

    [Fact]
    public async Task Deletes_a_beer_whose_code_was_scanned_when_it_belonged_to_another()
    {
        var (other, beer) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        var code = await api.AddCodeAsync(other);
        using var member = await api.CreateMemberClientAsync();
        await ScanAsync(member, code);
        await MoveCodeAsync(code, beer);

        var answer = await SendAsync(HttpMethod.Delete, $"/admin/beers/{beer.Value}");

        answer.Should().Be(HttpStatusCode.NoContent);
        (await CollectedAsync()).Should().Contain(collected => collected.BeerId == other);
        using var collection = await member.GetAsync(
            new Uri("/me/collection", UriKind.Relative),
            TestContext.Current.CancellationToken);
        collection.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Says_when_the_beer_or_the_code_does_not_exist()
    {
        var beer = await api.AddBeerAsync();
        var unknown = new BeerId(Guid.CreateVersion7());

        (await SendAsync(HttpMethod.Get, $"/admin/beers/{unknown.Value}")).Should().Be(HttpStatusCode.NotFound);
        (await SendAsync(HttpMethod.Delete, $"/admin/beers/{unknown.Value}")).Should().Be(HttpStatusCode.NotFound);
        (await MergeAsync(beer, unknown)).Should().Be(HttpStatusCode.NotFound);
        (await MergeAsync(unknown, beer)).Should().Be(HttpStatusCode.NotFound);
        var body = new { beer = unknown.Value, isPack = false, format = "can50", volumeCentiliters = 50 };
        (await SendAsync(HttpMethod.Put, $"/admin/codes/{NextCode()}", body)).Should().Be(HttpStatusCode.NotFound);
        var code = await api.AddCodeAsync(beer);
        (await SendAsync(HttpMethod.Put, $"/admin/codes/{code}", body)).Should().Be(HttpStatusCode.NotFound);
    }

    private static Gtin NextCode()
    {
        var digits = $"02{Interlocked.Increment(ref s_codeCount):D11}";
        return Enumerable.Range(0, 10)
            .Select(check => Gtin.TryCreate($"{digits}{check}", out var gtin) ? gtin : (Gtin?)null)
            .First(gtin => gtin is not null)
            .GetValueOrDefault();
    }

    private static async Task<ProfileResponse> ReadProfileAsync(HttpClient client) =>
        await client.GetFromJsonAsync<ProfileResponse>(
            new Uri("/me", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken)
        ?? throw new InvalidOperationException("The profile is empty.");

    private static async Task ScanAsync(HttpClient member, Gtin code, string format = "can50", Guid? scan = null)
    {
        using var response = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = scan ?? Guid.CreateVersion7(), gtin = code.Value, format },
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    private async Task<HttpStatusCode> SendPhotoAsync(BeerId beer, byte[] small, byte[] large)
    {
        using var form = SampleForms.ContentOf(SampleForms.CatalogPhoto(small, large));
        using var response = await _admin.PutAsync(
            new Uri($"/admin/beers/{beer.Value}/formats/can50/photo", UriKind.Relative),
            form,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private Task<HttpStatusCode> MergeAsync(BeerId kept, BeerId duplicate) =>
        SendAsync(HttpMethod.Post, "/admin/beers/merge", new { kept = kept.Value, duplicate = duplicate.Value });

    private Task<HttpStatusCode> MoveCodeAsync(Gtin code, BeerId beer) => SendAsync(
        HttpMethod.Put,
        $"/admin/codes/{code}",
        new { beer = beer.Value, isPack = false, format = "can50", volumeCentiliters = 50 });

    private async Task<HttpStatusCode> SendAsync(HttpMethod method, string path, object? body = null)
    {
        using var request = new HttpRequestMessage(method, new Uri(path, UriKind.Relative));
        request.Content = body is null ? null : JsonContent.Create(body);
        using var response = await _admin.SendAsync(request, TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private Task<Beer?> FindBeerAsync(BeerId id) => api.InDatabaseAsync(context =>
        context.Beers.SingleOrDefaultAsync(beer => beer.Id == id, TestContext.Current.CancellationToken));

    private Task<BeerCode?> FindCodeAsync(Gtin gtin) => api.InDatabaseAsync(context =>
        context.BeerCodes.SingleOrDefaultAsync(code => code.Gtin == gtin, TestContext.Current.CancellationToken));

    private Task<List<CollectedBeer>> CollectedAsync() => api.InDatabaseAsync(context =>
        context.CollectedBeers.ToListAsync(TestContext.Current.CancellationToken));
}
