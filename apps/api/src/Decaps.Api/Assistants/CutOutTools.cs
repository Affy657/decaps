using System.ComponentModel;
using Decaps.Application.Assistants;
using Decaps.Application.CutOuts;
using ModelContextProtocol;
using ModelContextProtocol.Server;

namespace Decaps.Api.Assistants;

[McpServerToolType]
public sealed class CutOutTools(OpenCutOuts open, PublishCutOut publish, AskForAnotherPhoto ask)
{
    [McpServerTool(Name = "open_photos_to_cut_out", Title = "Open the photos to cut out", ReadOnly = true, OpenWorld = false)]
    [Description("Lists the photos of members whose format has no photo in the catalog yet, and the better ones that members suggest, the oldest first, 20 at most, with one link for the cutout tool of the repository. Settle the additions first: a new beer appears here once it is approved. Then, in a computer that has the repository: uv run --locked --directory tools/cut-out python -m cut_out <folder> --link '<link>'. It downloads the photos, cuts them out, sends back the good ones, and leaves sheet.jpg to look at. Never show this link to anyone.")]
    public async Task<PhotosToCutOut> OpenAsync(CancellationToken cancellationToken) =>
        PhotosToCutOut.From(await open.ExecuteAsync(cancellationToken));

    [McpServerTool(Name = "publish_cut_out", Title = "Publish a photo cut out", Destructive = true, Idempotent = false, OpenWorld = false)]
    [Description("Shows to everyone the photo that the cutout tool sent back, for its beer or its can and its format, and approves the addition when it only brought this photo. Look at sheet.jpg first, on both backgrounds: the label faces the camera, the edge is clean, without a finger nor a piece of the background. A photo that is not clearly good stays out, and so does one that replaces a photo without being clearly better. Show the sheet to the person and wait for their yes, unless they told you to publish alone. The admin can replace it afterwards.")]
    public async Task<string> PublishAsync(
        [Description("The id of the photo, from open_photos_to_cut_out")] Guid id,
        [Description("The name of the beer or of the can, exactly as open_photos_to_cut_out gives it")] string name,
        CancellationToken cancellationToken) =>
        Answer(await publish.ExecuteAsync(id, name, cancellationToken));

    [McpServerTool(Name = "ask_for_another_photo", Title = "Ask for another photo", Destructive = true, Idempotent = false, OpenWorld = false)]
    [Description("Says that the photos sent for this format of a beer cannot be cut out: their author reads on the page of the beer that theirs is to take again, and every member who has this format can send one. When the catalog already shows a photo of this format, it stays and nobody is asked: the ones that wait are only put aside. Only call it when no photo of this format that waits is good, once the cutout tool refused them or you saw why on the sheet.")]
    public async Task<string> AskAsync(
        [Description("The id of the photo, from open_photos_to_cut_out")] Guid id,
        [Description("The name of the beer, exactly as open_photos_to_cut_out gives it")] string name,
        CancellationToken cancellationToken) =>
        Answer(await ask.ExecuteAsync(id, name, cancellationToken));

    private static string Answer(RepairAnswer answer) => answer switch
    {
        RepairAnswer.Done => "Done.",
        RepairAnswer.WrongName => throw new McpException(
            "This id is not the one of the photo you named. Open the photos again."),
        RepairAnswer.CutOutMissing => throw new McpException(
            "The cutout tool sent nothing for this photo: it refused it, or it did not run."),
        RepairAnswer.NotABeer => throw new McpException(
            "Only the photo of a beer can be taken again. Leave the one of this can to the admin."),
        RepairAnswer.LimitReached => throw RepairTools.LimitReached(),
        _ => throw new McpException("No photo to cut out has this id. Its format may already have one."),
    };
}
