using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Assistants;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;
using static Decaps.Api.IntegrationTests.ClaudeCalls;

namespace Decaps.Api.IntegrationTests;

public sealed class AssistantExtraTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string Typed = "Turbo Mouete Citron";
    private const string Right = "Turbo Mouette Citron";
    private const string NoPhoto = "No can that waits for a check has this id and a photo.";
    private const string NotWaiting = "No can that waits for a check has this id. It may already be checked.";

    private readonly Gtin _code = SampleCodes.Next();
    private McpClient _claude = null!;
    private HttpClient _member = new();

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await api.InDatabaseAsync(context => context.CatalogRepairs.ExecuteDeleteAsync(Cancelled));
        _member = await api.CreateMemberClientAsync();
        _claude = await ConnectAsync(api);
    }

    public ValueTask DisposeAsync()
    {
        _member.Dispose();
        return _claude.DisposeAsync();
    }

    [Fact]
    public async Task Lists_the_cans_to_check_without_naming_the_member()
    {
        var waiting = await SendAsync();

        waiting.GetProperty("name").GetString().Should().Be(Typed);
        waiting.GetProperty("code").GetString().Should().Be(_code.Value);
        waiting.GetProperty("format").GetString().Should().Be("slimCan25");
        waiting.GetProperty("hasPhoto").GetBoolean().Should().BeTrue();
        waiting.TryGetProperty("typedName", out _).Should().BeFalse();
        waiting.GetRawText().Should().NotContain("member").And.NotContain("/photo");
    }

    [Fact]
    public async Task Tells_the_typed_name_apart_from_the_one_written_ahead()
    {
        await WriteAheadAsync();

        var waiting = await SendAsync();

        waiting.GetProperty("name").GetString().Should().Be(Right);
        waiting.GetProperty("typedName").GetString().Should().Be(Typed);
    }

    [Fact]
    public async Task Shows_the_photo_of_a_can_until_it_is_checked()
    {
        var addition = IdOf(await SendAsync());

        var shown = await _claude.CallToolAsync("show_extra_photo", Showing(addition), cancellationToken: Cancelled);

        var photo = shown.Content.Should().ContainSingle().Which.Should().BeOfType<ImageContentBlock>().Subject;
        photo.DecodedData.ToArray().Should().Equal(SamplePhotos.Jpeg(1200, 1600));

        await CallAsync(_claude, "approve_extra", Approving(addition, Typed));
        await RefuseAsync(_claude, "show_extra_photo", Showing(addition), NoPhoto);
    }

    [Fact]
    public async Task Approves_a_can_with_the_name_and_the_format_of_its_photo()
    {
        var addition = IdOf(await SendAsync());

        await CallAsync(
            _claude,
            "approve_extra",
            Approving(addition, Typed, new { name = $" {Right} ", format = "can50" }));

        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.Approved);
        (await FindExtraAsync()).Should().Match<Extra>(extra =>
            extra.Name.Value == Right && extra.Format == BeerFormat.Can50);
        using var admin = await api.CreateAdminClientAsync();
        var repair = (await admin.ReadAsync<AssistantResponse>("/admin/assistant")).Repairs
            .Should().ContainSingle().Subject;
        repair.Kind.Should().Be(RepairKind.AdditionApproved);
        repair.BeerId.Should().BeNull();
        repair.BeerName.Should().Be(Right);
        repair.Before.Should().Be(Typed);
        repair.Codes.Should().Equal(_code.Value);
    }

    [Fact]
    public async Task Approves_a_can_as_it_is()
    {
        await WriteAheadAsync();
        var addition = IdOf(await SendAsync());

        await CallAsync(_claude, "approve_extra", Approving(addition, Right));

        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.Approved);
        (await FindExtraAsync()).Should().Match<Extra>(extra =>
            extra.Name.Value == Right && extra.Format == BeerFormat.SlimCan25);
    }

    [Fact]
    public async Task Refuses_a_can_under_another_name()
    {
        var addition = IdOf(await SendAsync());

        await RefuseAsync(
            _claude,
            "approve_extra",
            Approving(addition, Right),
            "This id is not the one of the can you named. Read the list again.");

        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.ToCheck);
        (await CountRepairsAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Refuses_a_can_already_checked()
    {
        var addition = IdOf(await SendAsync());
        await CallAsync(_claude, "approve_extra", Approving(addition, Typed));

        await RefuseAsync(_claude, "approve_extra", Approving(addition, Typed, new { name = Right }), NotWaiting);

        (await FindExtraAsync()).Name.Value.Should().Be(Typed);
        (await CountRepairsAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Refuses_a_name_that_is_not_one()
    {
        var addition = IdOf(await SendAsync());

        await RefuseAsync(
            _claude,
            "approve_extra",
            Approving(addition, Typed, new { name = " " }),
            "The name of a can has 2 to 80 characters.");

        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.ToCheck);
    }

    [Fact]
    public async Task Counts_the_cans_with_the_repairs_of_the_day()
    {
        var addition = IdOf(await SendAsync());
        var beer = new NamedBeer(await api.AddBeerAsync(), "Bobard");
        await api.InDatabaseAsync(context =>
        {
            context.AddRange(Enumerable.Range(0, CatalogRepair.DailyLimit)
                .Select(_ => CatalogRepair.Merge(beer, beer, [], TimeProvider.System.GetUtcNow())));
            return context.SaveChangesAsync(Cancelled);
        });

        await RefuseAsync(
            _claude,
            "approve_extra",
            Approving(addition, Typed),
            "40 changes were made in the last 24 hours, the most that these tools can do. The admin can go on by hand.");
    }

    [Fact]
    public async Task Lists_every_can_with_its_barcodes()
    {
        var addition = IdOf(await SendAsync());

        var waiting = await FindInListAsync();
        await CallAsync(_claude, "approve_extra", Approving(addition, Typed));
        var approved = await FindInListAsync();

        waiting.GetProperty("name").GetString().Should().Be(Typed);
        waiting.GetProperty("format").GetString().Should().Be("slimCan25");
        waiting.GetProperty("toCheck").GetBoolean().Should().BeTrue();
        approved.GetProperty("toCheck").GetBoolean().Should().BeFalse();
        approved.GetRawText().Should().NotContain("member").And.NotContain("photo");
    }

    [Fact]
    public async Task Corrects_a_can_already_approved()
    {
        var extra = await ApproveAsync();

        await CallAsync(_claude, "correct_extra", Correcting(extra, Typed, new { name = Right }));

        (await FindExtraAsync()).Should().Match<Extra>(known =>
            known.Name.Value == Right && known.Format == BeerFormat.SlimCan25);
        using var admin = await api.CreateAdminClientAsync();
        var repair = (await admin.ReadAsync<AssistantResponse>("/admin/assistant")).Repairs[0];
        repair.Kind.Should().Be(RepairKind.ExtraCorrected);
        repair.BeerId.Should().BeNull();
        repair.BeerName.Should().Be(Right);
        repair.Before.Should().Be(Typed);
        repair.Codes.Should().Equal(_code.Value);
    }

    [Fact]
    public async Task Corrects_a_can_written_ahead_that_nobody_scanned()
    {
        await WriteAheadAsync();
        var extra = IdOf(await FindInListAsync());

        await CallAsync(_claude, "correct_extra", Correcting(extra, Right, new { format = "slimCan25" }));

        (await FindExtraAsync()).Should().Match<Extra>(known =>
            known.Name.Value == Right && known.Format == BeerFormat.SlimCan25 && known.IsWrittenAhead);
    }

    [Fact]
    public async Task Leaves_a_can_that_waits_to_its_approval()
    {
        await SendAsync();
        var extra = IdOf(await FindInListAsync());

        await RefuseAsync(
            _claude,
            "correct_extra",
            Correcting(extra, Typed, new { name = Right }),
            "This can waits for a check: approve_extra corrects it in the same call.");

        (await FindExtraAsync()).Name.Value.Should().Be(Typed);
    }

    [Fact]
    public async Task Refuses_a_correction_that_changes_nothing()
    {
        var extra = await ApproveAsync();

        await RefuseAsync(
            _claude,
            "correct_extra",
            Correcting(extra, Typed, new { name = Typed, format = "slimCan25" }),
            "The catalog already says this.");

        (await CountRepairsAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Refuses_to_correct_another_can_than_the_one_it_names()
    {
        var extra = await ApproveAsync();

        await RefuseAsync(
            _claude,
            "correct_extra",
            Correcting(extra, Right, new { format = "can50" }),
            "This id is not the one of the can you named. Read the list again.");
        await RefuseAsync(
            _claude,
            "correct_extra",
            Correcting(Guid.CreateVersion7(), Typed, new { format = "can50" }),
            "No can of the catalog has this id.");

        (await FindExtraAsync()).Format.Should().Be(BeerFormat.SlimCan25);
    }

    private static Dictionary<string, object?> Correcting(Guid extra, string name, object corrections) =>
        new() { ["extraId"] = extra, ["name"] = name, ["corrections"] = corrections };

    private static Dictionary<string, object?> Showing(Guid addition) => new() { ["additionId"] = addition };

    private static Dictionary<string, object?> Approving(Guid addition, string name, object? corrections = null) =>
        new() { ["additionId"] = addition, ["name"] = name, ["corrections"] = corrections };

    private static Guid IdOf(JsonElement waiting) => waiting.GetProperty("id").GetGuid();

    private async Task<JsonElement> SendAsync()
    {
        using var form = SampleForms.ContentOf(SampleForms.Extra(_code.Value, Typed));
        using var added = await _member.PostAsync(new Uri("/me/extras", UriKind.Relative), form, Cancelled);
        added.StatusCode.Should().Be(HttpStatusCode.OK);
        return Read<JsonElement>(await CallAsync(_claude, "list_extras_to_check")).EnumerateArray()
            .Single(waiting => waiting.GetProperty("code").GetString() == _code.Value);
    }

    private async Task<Guid> ApproveAsync()
    {
        await CallAsync(_claude, "approve_extra", Approving(IdOf(await SendAsync()), Typed));
        return IdOf(await FindInListAsync());
    }

    private async Task<JsonElement> FindInListAsync() =>
        Read<JsonElement>(await CallAsync(_claude, "list_extras")).EnumerateArray()
            .Single(known => known.GetProperty("codes").EnumerateArray().Any(code => code.GetString() == _code.Value));

    private Task<int> WriteAheadAsync() => api.InDatabaseAsync(context =>
    {
        var extra = new ExtraId(Guid.CreateVersion7());
        BeerName.TryCreate(Right, out var name);
        context.AddRange(
            Extra.Describe(extra, name, BeerFormat.Can50) with { IsWrittenAhead = true },
            new ExtraCode(_code, extra));
        return context.SaveChangesAsync(Cancelled);
    });

    private Task<Extra> FindExtraAsync() => api.InDatabaseAsync(context => context.ExtraCodes
        .Where(known => known.Gtin == _code)
        .Join(context.Extras, known => known.ExtraId, extra => extra.Id, (_, extra) => extra)
        .SingleAsync(Cancelled));

    private Task<ReviewStatus> StatusOfAsync(Guid addition) => api.InDatabaseAsync(context => context.ExtraAdditions
        .Where(known => known.Id == new ExtraAdditionId(addition))
        .Select(known => known.Status)
        .SingleAsync(Cancelled));

    private Task<int> CountRepairsAsync() => api.InDatabaseAsync(context => context.CatalogRepairs.CountAsync(Cancelled));
}
