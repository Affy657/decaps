using System.ComponentModel;
using Decaps.Application.Assistants;
using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using ModelContextProtocol;
using ModelContextProtocol.Protocol;
using ModelContextProtocol.Server;

namespace Decaps.Api.Assistants;

[McpServerToolType]
public sealed class ExtraTools(ApproveExtraAddition approve)
{
    private const int ExtraLimit = 100;

    [McpServerTool(Name = "list_extras_to_check", Title = "List the energy drinks that wait for a check", ReadOnly = true, OpenWorld = false)]
    [Description("Lists the cans that are not beers, such as energy drinks, that members sent and that nobody checked yet, the oldest first, 100 at most.")]
    public static async Task<IReadOnlyList<AddedExtra>> ListExtrasToCheckAsync(
        IExtraReview review,
        CancellationToken cancellationToken) =>
        [.. (await review.ReadQueueAsync(ExtraLimit, cancellationToken)).Select(AddedExtra.From)];

    [McpServerTool(Name = "show_extra_photo", Title = "Show the photo of an energy drink", ReadOnly = true, OpenWorld = false)]
    [Description("Shows the photo that a member sent with a can that is not a beer, to read its name and its format.")]
    public static async Task<ImageContentBlock> ShowExtraPhotoAsync(
        ReadExtraPhoto read,
        [Description("The id of the addition, from list_extras_to_check")] Guid additionId,
        CancellationToken cancellationToken) =>
        await read.OfAdditionToCheckAsync(new ExtraAdditionId(additionId), cancellationToken) is { } photo
            ? ImageContentBlock.FromBytes(photo.Content, photo.MediaType)
            : throw new McpException("No can that waits for a check has this id and a photo.");

    [McpServerTool(Name = "approve_extra", Title = "Approve an energy drink", Destructive = true, Idempotent = false, OpenWorld = false)]
    [Description("Approves a can that is not a beer and that waits for a check: everyone then sees it. Look at its photo first, and correct in the same call what it shows otherwise. Never call it without a proof of both the can and its barcode: the photo proves only the can. A beer, a photo that shows no can and a name made up stay with the admin.")]
    public async Task<string> ApproveExtraAsync(
        [Description("The id of the addition, from list_extras_to_check")] Guid additionId,
        [Description("The name of the can, exactly as list_extras_to_check gives it")] string name,
        CancellationToken cancellationToken,
        [Description("Only what is wrong, as the can shows it")] CorrectedExtra? corrections = null) =>
        Answer(await approve.ExecuteAsync(
            new ExtraAdditionId(additionId),
            name,
            corrections is null ? new ExtraFacts() : corrections.ToFacts(),
            cancellationToken));

    private static string Answer(RepairAnswer answer) => answer switch
    {
        RepairAnswer.Done => "Done.",
        RepairAnswer.WrongName => throw new McpException(
            "This id is not the one of the can you named. Read the list again."),
        RepairAnswer.LimitReached => throw RepairTools.LimitReached(),
        _ => throw new McpException("No can that waits for a check has this id. It may already be checked."),
    };
}
