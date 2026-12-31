using System.ComponentModel;
using Decaps.Application;
using Decaps.Application.Additions;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Application.CatalogGaps;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using ModelContextProtocol;
using ModelContextProtocol.Protocol;
using ModelContextProtocol.Server;

namespace Decaps.Api.Assistants;

[McpServerToolType]
public sealed class ReadingTools(IFilledEntries entries)
{
    private const int AdditionLimit = 100;
    private const string PageDescription = "The page to read, from 1";

    [McpServerTool(Name = "list_missing_data", Title = "List what is missing", ReadOnly = true, OpenWorld = false)]
    [Description("Lists the beers and the breweries that have blanks, with the names of these blanks. The emptiest first, then the latest that a member added, 100 of each on a page, with the full counts.")]
    public static async Task<MissingData> ListMissingDataAsync(
        ReadCatalogGaps gaps,
        CancellationToken cancellationToken,
        [Description(PageDescription)] int page = 1,
        [Description("Only the beers that members added, and the breweries of these beers")] bool addedByMembers = false) =>
        MissingData.From(addedByMembers
            ? await gaps.FindAddedAsync(ListPage.Of(page), cancellationToken)
            : await gaps.FindFillableAsync(ListPage.Of(page), cancellationToken));

    [McpServerTool(Name = "list_additions_to_check", Title = "List what waits for a check", ReadOnly = true, OpenWorld = false)]
    [Description("Lists the beers, the barcodes and the photos that members sent and that nobody checked yet, the oldest first, 100 at most. A beer comes with the beers of the catalog that look like it, a barcode with the known one that ends the same.")]
    public static async Task<IReadOnlyList<AddedEntry>> ListAdditionsToCheckAsync(
        ExamineAdditions examine,
        CancellationToken cancellationToken) =>
        [.. (await examine.ExecuteAsync(AdditionLimit, cancellationToken)).Select(AddedEntry.From)];

    [McpServerTool(Name = "show_addition_photo", Title = "Show the photos of an addition", ReadOnly = true, OpenWorld = false)]
    [Description("Shows the photo that a member sent with an addition, to read the name, the strength and the format on the can. When the member also took the back, it comes second: read there the digits of the barcode, the strength, the ingredients and who brews it.")]
    public static async Task<IEnumerable<ImageContentBlock>> ShowAdditionPhotoAsync(
        ReadAdditionPhoto read,
        [Description("The id of the addition, from list_additions_to_check")] Guid additionId,
        CancellationToken cancellationToken) =>
        await read.ExecuteToCheckAsync(new AdditionId(additionId), cancellationToken) is { Count: > 0 } photos
            ? photos.Select(photo => ImageContentBlock.FromBytes(photo.Content, photo.MediaType))
            : throw new McpException("Nothing that waits for a check has this id and a photo.");

    [McpServerTool(Name = "search_beers", Title = "Search the beers", ReadOnly = true, OpenWorld = false)]
    [Description("Finds the beers of the catalog whose name matches the words. At most 50.")]
    public static async Task<IReadOnlyList<FoundBeer>> SearchBeersAsync(
        SearchCatalogEntries search,
        [Description("One or more words of the name of the beer")] string words,
        CancellationToken cancellationToken) =>
        string.IsNullOrWhiteSpace(words)
            ? throw new McpException("Type one word at least.")
            : [.. (await search.ExecuteAsync(words, cancellationToken)).Select(FoundBeer.From)];

    [McpServerTool(Name = "list_breweries", Title = "List the breweries", ReadOnly = true, OpenWorld = false)]
    [Description("Lists every brewery of the catalog, by name.")]
    public static async Task<IReadOnlyList<FoundBrewery>> ListBreweriesAsync(
        IBreweries breweries,
        CancellationToken cancellationToken) =>
        [.. (await breweries.ReadAllByNameAsync(cancellationToken)).Select(FoundBrewery.From)];

    [McpServerTool(Name = "read_beer", Title = "Read a beer", ReadOnly = true, OpenWorld = false)]
    [Description("Reads what the catalog knows about a beer, and what you wrote there before. A value that is undone was wrong: do not write it again.")]
    public async Task<EntryDetails> ReadBeerAsync(
        ICatalogEditor catalog,
        [Description("The id of the beer")] Guid beerId,
        CancellationToken cancellationToken)
    {
        var id = new BeerId(beerId);
        return await ReadAsync(new EntryId.OfBeer(id), cancellationToken) is { } beer
            && await catalog.ReadAsync(id, cancellationToken) is { } stored
            ? beer with { Codes = CodesOf(stored, isPack: false), PackCodes = CodesOf(stored, isPack: true) }
            : throw new McpException("No beer has this id.");
    }

    [McpServerTool(Name = "read_brewery", Title = "Read a brewery", ReadOnly = true, OpenWorld = false)]
    [Description("Reads what the catalog knows about a brewery, and what you wrote there before. A value that is undone was wrong: do not write it again.")]
    public async Task<EntryDetails> ReadBreweryAsync(
        [Description("The id of the brewery")] Guid breweryId,
        CancellationToken cancellationToken) =>
        await ReadAsync(new EntryId.OfBrewery(new BreweryId(breweryId)), cancellationToken)
        ?? throw new McpException("No brewery has this id.");

    [McpServerTool(Name = "list_written_data", Title = "List what was written", ReadOnly = true, OpenWorld = false)]
    [Description("Lists the values written with these tools, with their source. The latest first, 100 on a page, with the full count.")]
    public async Task<WrittenData> ListWrittenDataAsync(
        CancellationToken cancellationToken,
        [Description(PageDescription)] int page = 1)
    {
        var read = ListPage.Of(page);
        return WrittenData.From(await entries.ReadLatestAsync(read.Start..read.End, cancellationToken));
    }

    private async Task<EntryDetails?> ReadAsync(EntryId id, CancellationToken cancellationToken) =>
        await entries.ReadAsync(id, cancellationToken) is { } entry
            ? new EntryDetails(
                NameOf(entry.Content),
                (entry.Content as BreweryContent)?.Brewery.Country,
                KnownIn(entry.Content),
                [.. entry.Facts.Select(FilledValue.From)])
            : null;

    private static Dictionary<string, string> KnownIn(EntryContent content)
    {
        var known = new Dictionary<string, string>();
        foreach (var field in Enum.GetValues<CatalogField>())
        {
            if (field != CatalogField.Name && content.Read(field) is { } value)
            {
                known.Add(EnumNames.Of(field), value);
            }
        }

        return known;
    }

    private static string NameOf(EntryContent content) => content switch
    {
        BeerContent beer => beer.Beer.Name,
        BreweryContent brewery => brewery.Brewery.Name,
        _ => string.Empty,
    };

    private static string[] CodesOf(CatalogBeer beer, bool isPack) =>
        [.. beer.Codes.Where(code => code.IsPack == isPack).Select(code => code.Gtin.Value)];
}
