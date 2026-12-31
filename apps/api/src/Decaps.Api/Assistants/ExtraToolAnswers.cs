using System.ComponentModel;
using Decaps.Application.Assistants;
using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using ModelContextProtocol;

namespace Decaps.Api.Assistants;

public sealed record AddedExtra(
    Guid Id,
    [property: Description("The barcode that was read, on 14 digits. The zeros in front may not be printed")]
    string Code,
    string Name,
    [property: Description("The name that the member read on the can, when we wrote the can ahead under another name: a name far from ours means a wrong barcode")]
    string? TypedName,
    BeerFormat Format,
    [property: Description("True when show_extra_photo can show what the member photographed")] bool HasPhoto,
    DateTimeOffset AddedAt)
{
    public static AddedExtra From(ExtraToCheck toCheck) => new(
        toCheck.Addition.Id.Value,
        toCheck.Addition.Gtin.Value,
        toCheck.Extra.Name.Value,
        toCheck.TypedName,
        toCheck.Extra.Format,
        toCheck.Addition.Photo is not null,
        toCheck.Addition.AddedAt);
}

public sealed record ListedExtra(
    Guid Id,
    string Name,
    BeerFormat Format,
    [property: Description("Its barcodes, on 14 digits. The zeros in front may not be printed")]
    IReadOnlyList<string> Codes,
    [property: Description("True while nobody has checked what a member sent")] bool ToCheck)
{
    public static ListedExtra From(KnownExtra known) => new(
        known.Extra.Id.Value,
        known.Extra.Name.Value,
        known.Extra.Format,
        [.. known.Codes.Select(code => code.Value)],
        known.IsToCheck);
}

public sealed record CorrectedExtra(
    [property: Description("The whole name, such as Red Bull Summer Edition")] string? Name = null,
    [property: Description("Can or bottle, with its size")] BeerFormat? Format = null)
{
    public ExtraFacts ToFacts() => Name switch
    {
        null => new ExtraFacts(Format: Format),
        _ when BeerName.TryCreate(Name, out var name) => new ExtraFacts(name, Format),
        _ => throw new McpException("The name of a can has 2 to 80 characters."),
    };
}
