using System.ComponentModel;
using Decaps.Application.CutOuts;
using Decaps.Domain.Beers;

namespace Decaps.Api.Assistants;

public sealed record PhotosToCutOut(
    IReadOnlyList<WaitingPhoto> Photos,
    [property: Description("The secret link to give to the cutout tool, valid for an hour. Absent when nothing waits")]
    Uri? Link = null)
{
    public static PhotosToCutOut From(OpenedCutOuts opened) =>
        new([.. opened.Photos.Select(WaitingPhoto.From)], opened.Link);
}

public sealed record WaitingPhoto(
    [property: Description("The id of the addition that brought the photo. The cutout tool names its files after it")]
    Guid Id,
    string Name,
    BeerFormat Format,
    [property: Description("The barcode that the member scanned, on 14 digits")]
    string Code,
    [property: Description("True when publishing the photo also approves this barcode: prove it first, as for approve_addition")]
    bool HasCodeToProve,
    [property: Description("True when the catalog already shows a photo of this format, that a member finds poor: publish this one only when it is clearly better")]
    bool ReplacesPhoto)
{
    public static WaitingPhoto From(PhotoToCutOut photo) =>
        new(photo.AdditionId, photo.Name, photo.Format, photo.Code.Value, photo.HasCodeToProve, photo.ReplacesPhoto);
}
