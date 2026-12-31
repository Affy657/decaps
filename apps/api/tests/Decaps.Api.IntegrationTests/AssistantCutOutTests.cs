using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Assistants;
using Decaps.Application.CutOuts;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using ModelContextProtocol.Client;
using static Decaps.Api.IntegrationTests.ClaudeCalls;

namespace Decaps.Api.IntegrationTests;

public sealed class AssistantCutOutTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string Lune = "Postiche Lune";
    private const string Mouette = "Turbo Mouette Citron";
    private const string NotWaiting = "No photo to cut out has this id. Its format may already have one.";
    private const string OtherName = "This id is not the one of the photo you named. Open the photos again.";

    private McpClient _claude = null!;
    private BeerId _beer;

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await api.InDatabaseAsync(async context =>
        {
            await context.CatalogRepairs.ExecuteDeleteAsync(Cancelled);
            await context.Additions.ExecuteDeleteAsync(Cancelled);
            return await context.ExtraAdditions.ExecuteDeleteAsync(Cancelled);
        });
        _beer = await api.AddBeerAsync();
        _claude = await ConnectAsync(api);
    }

    public ValueTask DisposeAsync() => _claude.DisposeAsync();

    [Fact]
    public async Task Opens_nothing_when_no_photo_waits()
    {
        var opened = await OpenAsync();

        opened.Photos.Should().BeEmpty();
        opened.Link.Should().BeNull();
    }

    [Fact]
    public async Task Opens_the_photo_of_a_new_beer_once_it_is_approved()
    {
        var addition = await api.AddNewBeerToCheckAsync(_beer);
        (await OpenAsync()).Photos.Should().BeEmpty();
        await ChangeAsync(addition.Id, known => known.Approve(DateTimeOffset.UtcNow));

        var opened = await OpenAsync();

        opened.Link!.AbsolutePath.Should().StartWith("/cut-outs/");
        opened.Photos.Should().Equal(
            new WaitingPhoto(addition.Id.Value, Lune, BeerFormat.Can50, addition.Gtin.Value, HasCodeToProve: false, ReplacesPhoto: false));
        api.CutOuts.Opened.Should().ContainSingle().Which.Photo.Should().Be(addition.Photo!.Value);
    }

    [Fact]
    public async Task Says_when_a_photo_brings_a_barcode_that_nobody_proved()
    {
        BeerText.TryCreate("Lune", out var typed);
        var found = await SendAsync(submission => Addition.OfBeerWrittenAhead(submission, _beer, typed));
        var alone = await SendAsync(submission => Addition.OfPhoto(submission, _beer));

        (await OpenAsync()).Photos.Should().Satisfy(
            photo => photo.Id == found.Id.Value && photo.HasCodeToProve,
            photo => photo.Id == alone.Id.Value && !photo.HasCodeToProve);
    }

    [Fact]
    public async Task Leaves_out_what_was_refused_what_is_to_take_again_and_what_has_a_photo()
    {
        await SendAsync(submission => Addition.OfPhoto(submission, _beer), sent => sent.Reject(DateTimeOffset.UtcNow));
        await SendAsync(
            submission => Addition.OfNewCode(submission, _beer),
            sent => sent.Approve(DateTimeOffset.UtcNow),
            sent => sent.AskForAnotherPhoto(DateTimeOffset.UtcNow));
        var photographed = await api.AddBeerAsync();
        await SendAsync(
            submission => Addition.OfPhoto(submission, photographed),
            sent => sent.Approve(DateTimeOffset.UtcNow));
        await SendAsync(submission => Addition.OfNewCode(submission, photographed));
        await api.PhotographAsync(photographed);

        (await OpenAsync()).Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Replaces_the_photo_of_a_beer_by_a_better_one()
    {
        await api.PhotographAsync(_beer);
        var current = (await api.FindBeerAsync(_beer))!.PhotoOf(BeerFormat.Can50);
        var better = await SendAsync(submission => Addition.OfPhoto(submission, _beer));
        (await OpenAsync()).Photos.Should().ContainSingle()
            .Which.Should().Match<WaitingPhoto>(photo => photo.Id == better.Id.Value && photo.ReplacesPhoto);
        await SendBackAsync(better.Id.Value);

        await CallAsync(_claude, "publish_cut_out", Naming(better.Id.Value, Lune));

        (await api.FindBeerAsync(_beer))!.PhotoOf(BeerFormat.Can50).Should().NotBeNull().And.NotBe(current);
        (await ReadAsync(better.Id)).Status.Should().Be(ReviewStatus.Approved);
        (await OpenAsync()).Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Tells_a_better_photo_from_a_first_one_in_the_queue()
    {
        var unseen = await api.AddBeerAsync();
        var first = await SendAsync(submission => Addition.OfPhoto(submission, unseen));
        await api.PhotographAsync(_beer);
        var better = await SendAsync(submission => Addition.OfPhoto(submission, _beer));
        var code = await SendAsync(submission => Addition.OfNewCode(submission, _beer));

        var queue = Read<JsonElement>(await CallAsync(_claude, "list_additions_to_check")).EnumerateArray()
            .ToDictionary(
                entry => entry.GetProperty("id").GetGuid(),
                entry => entry.GetProperty("replacesPhoto").GetBoolean());

        queue[better.Id.Value].Should().BeTrue();
        queue[first.Id.Value].Should().BeFalse();
        queue[code.Id.Value].Should().BeFalse();
    }

    [Fact]
    public async Task Puts_aside_a_better_photo_that_cannot_be_cut_out_and_keeps_the_current_one()
    {
        var shown = await SendAsync(
            submission => Addition.OfPhoto(submission, _beer),
            sent => sent.Approve(DateTimeOffset.UtcNow));
        await api.PhotographAsync(_beer);
        var poor = await SendAsync(submission => Addition.OfPhoto(submission, _beer));

        await CallAsync(_claude, "ask_for_another_photo", Naming(poor.Id.Value, Lune));

        (await ReadAsync(poor.Id)).IsPhotoToRetake.Should().BeTrue();
        (await ReadAsync(shown.Id)).IsPhotoToRetake.Should().BeFalse();
        (await OpenAsync()).Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Publishes_the_photo_and_approves_the_addition_that_only_brought_it()
    {
        var addition = await SendAsync(submission => Addition.OfPhoto(submission, _beer));
        await SendBackAsync(addition.Id.Value);

        await CallAsync(_claude, "publish_cut_out", Naming(addition.Id.Value, Lune));

        var shown = (await api.FindBeerAsync(_beer))!.PhotoOf(BeerFormat.Can50)!.Value;
        api.Photos.Photos[shown.InCatalog(PhotoSize.Large)].Height.Should().Be(960);
        api.Photos.Photos[shown.InCatalog(PhotoSize.Small)].Height.Should().Be(320);
        (await ReadAsync(addition.Id)).Status.Should().Be(ReviewStatus.Approved);
        var repair = await api.InDatabaseAsync(context => context.CatalogRepairs.SingleAsync(Cancelled));
        (repair.Kind, repair.BeerId, repair.BeerName).Should().Be((RepairKind.AdditionApproved, _beer, Lune));
        repair.Codes.Should().Equal(addition.Gtin);
        (await OpenAsync()).Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Publishes_the_photo_of_a_beer_already_approved_without_a_line_in_the_admin()
    {
        var addition = await SendAsync(
            submission => Addition.OfNewCode(submission, _beer),
            sent => sent.Approve(DateTimeOffset.UtcNow));
        await SendBackAsync(addition.Id.Value);

        await CallAsync(_claude, "publish_cut_out", Naming(addition.Id.Value, Lune));

        (await api.FindBeerAsync(_beer))!.PhotoOf(BeerFormat.Can50).Should().NotBeNull();
        (await CountRepairsAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Publishes_the_photo_of_a_can_that_is_not_a_beer()
    {
        var addition = await api.AddExtraAsync();
        (await OpenAsync()).Photos.Should().BeEmpty();
        await ApproveExtraAsync(addition);
        (await OpenAsync()).Photos.Should().ContainSingle()
            .Which.Should().Match<WaitingPhoto>(photo => photo.Id == addition.Value && photo.Name == Mouette);
        await SendBackAsync(addition.Value);

        await CallAsync(_claude, "publish_cut_out", Naming(addition.Value, Mouette));

        (await api.InDatabaseAsync(context => context.ExtraAdditions
            .Where(sent => sent.Id == addition)
            .Join(context.Extras, sent => sent.ExtraId, extra => (ExtraId?)extra.Id, (_, extra) => extra.Photo)
            .SingleAsync(Cancelled))).Should().NotBeNull();
        (await OpenAsync()).Photos.Should().BeEmpty();
    }

    [Theory]
    [InlineData(null)]
    [InlineData(700)]
    public async Task Refuses_a_photo_that_the_tool_did_not_send_back_whole(int? largeHeight)
    {
        var addition = await SendAsync(submission => Addition.OfPhoto(submission, _beer));
        if (largeHeight is { } height)
        {
            await SendBackAsync(addition.Id.Value, height);
        }

        await RefuseAsync(
            _claude,
            "publish_cut_out",
            Naming(addition.Id.Value, Lune),
            "The cutout tool sent nothing for this photo: it refused it, or it did not run.");

        (await ReadAsync(addition.Id)).Status.Should().Be(ReviewStatus.ToCheck);
        (await api.FindBeerAsync(_beer))!.Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Counts_the_photos_with_the_changes_of_the_day()
    {
        var addition = await SendAsync(submission => Addition.OfPhoto(submission, _beer));
        await SendBackAsync(addition.Id.Value);
        var beer = new NamedBeer(_beer, Lune);
        await api.InDatabaseAsync(context =>
        {
            context.AddRange(Enumerable.Range(0, CatalogRepair.DailyLimit)
                .Select(_ => CatalogRepair.Merge(beer, beer, [], DateTimeOffset.UtcNow)));
            return context.SaveChangesAsync(Cancelled);
        });

        await RefuseAsync(
            _claude,
            "publish_cut_out",
            Naming(addition.Id.Value, Lune),
            "40 changes were made in the last 24 hours, the most that these tools can do. The admin can go on by hand.");

        (await api.FindBeerAsync(_beer))!.Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Asks_the_members_for_another_photo()
    {
        var addition = await SendAsync(
            submission => Addition.OfNewCode(submission, _beer),
            sent => sent.Approve(DateTimeOffset.UtcNow));

        await CallAsync(_claude, "ask_for_another_photo", Naming(addition.Id.Value, Lune));

        (await ReadAsync(addition.Id)).IsPhotoToRetake.Should().BeTrue();
        (await OpenAsync()).Photos.Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_the_photo_of_a_can_that_is_not_a_beer_to_the_admin()
    {
        var addition = await api.AddExtraAsync();
        await ApproveExtraAsync(addition);

        await RefuseAsync(
            _claude,
            "ask_for_another_photo",
            Naming(addition.Value, Mouette),
            "Only the photo of a beer can be taken again. Leave the one of this can to the admin.");
    }

    [Theory]
    [InlineData("publish_cut_out")]
    [InlineData("ask_for_another_photo")]
    public async Task Refuses_another_name_and_a_photo_that_does_not_wait(string tool)
    {
        var addition = await SendAsync(submission => Addition.OfPhoto(submission, _beer));

        await RefuseAsync(_claude, tool, Naming(addition.Id.Value, "Postiche Soleil"), OtherName);
        await RefuseAsync(_claude, tool, Naming(Guid.CreateVersion7(), Lune), NotWaiting);
    }

    private static Dictionary<string, object?> Naming(Guid id, string name) => new() { ["id"] = id, ["name"] = name };

    private async Task<PhotosToCutOut> OpenAsync() =>
        Read<PhotosToCutOut>(await CallAsync(_claude, "open_photos_to_cut_out"));

    private async Task SendBackAsync(Guid addition, int largeHeight = 960)
    {
        Photo.TryCreate(SamplePhotos.ExtendedWebp(120, 320), out var small);
        Photo.TryCreate(SamplePhotos.ExtendedWebp(360, largeHeight), out var large);
        await api.Photos.SaveAsync(new PhotoName($"cut-out-{addition:N}-320"), small!, Cancelled);
        await api.Photos.SaveAsync(new PhotoName($"cut-out-{addition:N}-960"), large!, Cancelled);
    }

    private async Task<Addition> SendAsync(Func<Submission, Addition> create, params Action<Addition>[] changes)
    {
        var addition = create(new Submission(
            await api.JoinAsync(),
            SampleCodes.Next(),
            BeerFormat.Can50,
            api.Photos.Add(SamplePhotos.Jpeg(1200, 1600)),
            DateTimeOffset.UtcNow));
        Array.ForEach(changes, change => change(addition));
        await api.InDatabaseAsync(context =>
        {
            context.Add(addition);
            return context.SaveChangesAsync(Cancelled);
        });
        return addition;
    }

    private Task<int> ChangeAsync(AdditionId addition, Action<Addition> change) => api.InDatabaseAsync(async context =>
    {
        change(await context.Additions.SingleAsync(known => known.Id == addition, Cancelled));
        return await context.SaveChangesAsync(Cancelled);
    });

    private Task<Addition> ReadAsync(AdditionId addition) => api.InDatabaseAsync(context =>
        context.Additions.AsNoTracking().SingleAsync(known => known.Id == addition, Cancelled));

    private Task<int> ApproveExtraAsync(ExtraAdditionId addition) => api.InDatabaseAsync(async context =>
    {
        (await context.ExtraAdditions.SingleAsync(known => known.Id == addition, Cancelled)).Approve(DateTimeOffset.UtcNow);
        return await context.SaveChangesAsync(Cancelled);
    });

    private Task<int> CountRepairsAsync() => api.InDatabaseAsync(context => context.CatalogRepairs.CountAsync(Cancelled));
}
