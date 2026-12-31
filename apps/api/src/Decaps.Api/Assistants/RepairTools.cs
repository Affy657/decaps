using System.ComponentModel;
using Decaps.Application.Assistants;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using ModelContextProtocol;
using ModelContextProtocol.Server;

namespace Decaps.Api.Assistants;

[McpServerToolType]
public sealed class RepairTools(RepairCatalog repair)
{
    private const string ProveFirst =
        "Read each beer first, and never call it without a proof of both the beer and its barcode: a photo of the front proves only the beer.";

    [McpServerTool(Name = "replace_code", Title = "Replace a misread barcode", Destructive = true, Idempotent = false, OpenWorld = false)]
    [Description($"Puts the right barcode in the place of a misread one, on the same beer. The last six digits of a misread one are usually right, so the right one ends the same. Never take it from Open Food Facts nor from a copy of it. {ProveFirst}")]
    public async Task<string> ReplaceCodeAsync(
        ShownBeer beer,
        [Description("The misread barcode, on 14 digits, that the beer has now")] string misread,
        [Description("The right barcode, on 14 digits")] string right,
        CancellationToken cancellationToken) =>
        Answer(await repair.ReplaceCodeAsync(beer.ToNamed(), ReadCode(misread), ReadCode(right), cancellationToken));

    [McpServerTool(Name = "move_code", Title = "Move a barcode to another beer", Destructive = true, Idempotent = false, OpenWorld = false)]
    [Description($"Moves a barcode from the wrong beer to the right one. What the members collected with this barcode follows it, and moving it back does not always give it back. {ProveFirst}")]
    public async Task<string> MoveCodeAsync(
        [Description("The barcode, on 14 digits")] string code,
        [Description("The beer that has the barcode now")] ShownBeer from,
        [Description("The beer that should have it")] ShownBeer to,
        CancellationToken cancellationToken) =>
        Answer(await repair.MoveCodeAsync(ReadCode(code), from.ToNamed(), to.ToNamed(), cancellationToken));

    [McpServerTool(Name = "merge_beers", Title = "Merge two beers for good", Destructive = true, Idempotent = false, OpenWorld = false)]
    [Description($"Merges a duplicate into the beer to keep: its barcodes and what the members collected go to the beer kept, then the duplicate disappears. When the duplicate waits for a check, the merge approves the barcode that came with it. Nothing can undo it, so merge only two entries of the very same beer, never two variants, nor an alcohol-free beer with the one that has alcohol. {ProveFirst}")]
    public async Task<string> MergeBeersAsync(
        [Description("The beer that stays")] ShownBeer kept,
        [Description("The beer that disappears")] ShownBeer duplicate,
        CancellationToken cancellationToken) =>
        Answer(await repair.MergeAsync(kept.ToNamed(), duplicate.ToNamed(), cancellationToken));

    [McpServerTool(Name = "approve_addition", Title = "Approve what a member added", Destructive = true, Idempotent = false, OpenWorld = false)]
    [Description($"Approves a new beer or a new barcode that waits for a check: everyone then sees it, and the member is told. Correct in the same call what the photo shows otherwise. If the catalog already has this beer, merge them instead, and if the barcode is misread, replace it first. {ProveFirst}")]
    public async Task<string> ApproveAdditionAsync(
        [Description("The id of the addition, from list_additions_to_check")] Guid additionId,
        ShownBeer beer,
        CancellationToken cancellationToken,
        [Description("Only what is wrong or missing, as the can shows it")] CorrectedCan? corrections = null) =>
        Answer(await repair.ApproveAsync(
            new AdditionId(additionId),
            beer.ToNamed(),
            corrections is null ? new CanFacts() : corrections.ToFacts(),
            cancellationToken));

    internal static McpException LimitReached() => new(
        $"{CatalogRepair.DailyLimit} changes were made in the last 24 hours, the most that these tools can do. The admin can go on by hand.");

    private static Gtin ReadCode(string code) =>
        Gtin.TryCreate(code, out var read)
            ? read
            : throw new McpException("A code has 14 digits, and the last one checks the others.");

    private static string Answer(RepairAnswer answer) => answer switch
    {
        RepairAnswer.Done => "Done.",
        RepairAnswer.SameTwice => throw new McpException("Give two different ones."),
        RepairAnswer.WrongName => throw new McpException(
            "This id is not the one of the beer you named. Read both beers again."),
        RepairAnswer.CodeElsewhere => throw new McpException(
            "This beer does not have this code. The change may already be done."),
        RepairAnswer.CodeTaken => throw new McpException(
            "The right code is already in the catalog, on another beer or on a pack. If both entries are the same beer, merge them first."),
        RepairAnswer.BeerToCheck => throw new McpException(
            "Nobody has checked this beer yet. Keep the other one, or approve this one first when it is not a duplicate."),
        RepairAnswer.AddedBeerKept => throw new McpException(
            "You added or approved the beer to keep, and the other one was checked by a person: keep that one."),
        RepairAnswer.OnlyOneAlcoholFree => throw new McpException(
            "Only one of the two is alcohol-free, so they are not the same beer. If a strength is missing, fill it first."),
        RepairAnswer.NotWaiting => throw new McpException(
            "Nothing that waits for a check has this id on this beer. It may already be checked."),
        RepairAnswer.PhotoToPrepare => throw new McpException(
            "A photo is cut out before it is shown: open_photos_to_cut_out, then publish_cut_out, which approves it."),
        RepairAnswer.BeerAlreadyChecked => throw new McpException(
            "This beer was already checked, so only the format of the code can be corrected."),
        RepairAnswer.LimitReached => throw LimitReached(),
        _ => throw new McpException("Nothing in the catalog has this id. The change may already be done."),
    };
}
