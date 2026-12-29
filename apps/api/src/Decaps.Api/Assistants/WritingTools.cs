using System.ComponentModel;
using System.Globalization;
using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using ModelContextProtocol;
using ModelContextProtocol.Server;

namespace Decaps.Api.Assistants;

[McpServerToolType]
public sealed class WritingTools(CompleteEntry complete)
{
    [McpServerTool(Name = "complete_beer", Title = "Complete a beer", Destructive = false, Idempotent = true, OpenWorld = false)]
    [Description("Fills the blanks of a beer, each with its source. Give only what you found. The answer says, for each value, whether it was filled, and otherwise why it was not.")]
    public Task<IReadOnlyList<AnsweredFact>> CompleteBeerAsync(
        [Description("The id of the beer")] Guid beerId,
        BeerValues values,
        CancellationToken cancellationToken) =>
        CompleteAsync(
            new EntryId.OfBeer(new BeerId(beerId)),
            [
                Propose(CatalogField.Brand, values.Brand?.Value, values.Brand?.Source),
                Propose(CatalogField.Variant, values.Variant?.Value, values.Variant?.Source),
                Propose(CatalogField.Style, values.Style?.Value.ToString(), values.Style?.Source),
                Propose(CatalogField.Color, values.Color?.Value.ToString(), values.Color?.Source),
                Propose(
                    CatalogField.AlcoholByVolume,
                    values.AlcoholByVolume?.Value.ToString(CultureInfo.InvariantCulture),
                    values.AlcoholByVolume?.Source),
                Propose(CatalogField.Brewery, values.Brewery?.BreweryId.ToString(), values.Brewery?.Source),
                ProposeStory(values.Story),
            ],
            cancellationToken);

    [McpServerTool(Name = "complete_brewery", Title = "Complete a brewery", Destructive = false, Idempotent = true, OpenWorld = false)]
    [Description("Fills the blanks of a brewery, each with its source. Give only what you found. The answer says, for each value, whether it was filled, and otherwise why it was not.")]
    public Task<IReadOnlyList<AnsweredFact>> CompleteBreweryAsync(
        [Description("The id of the brewery")] Guid breweryId,
        BreweryValues values,
        CancellationToken cancellationToken) =>
        CompleteAsync(
            new EntryId.OfBrewery(new BreweryId(breweryId)),
            [
                Propose(CatalogField.City, values.City?.Value, values.City?.Source),
                Propose(
                    CatalogField.FoundedIn,
                    values.FoundedIn?.Value.ToString(CultureInfo.InvariantCulture),
                    values.FoundedIn?.Source),
                ProposeStory(values.Story),
                Propose(CatalogField.Coordinates, values.Coordinates?.Write(), values.Coordinates?.Source),
            ],
            cancellationToken);

    [McpServerTool(Name = "add_brewery", Title = "Add a brewery", Destructive = false, Idempotent = false, OpenWorld = false)]
    [Description("Adds a brewery that the catalog does not have, so that a beer can name it. Look for it with list_breweries first.")]
    public static async Task<NewBrewery> AddBreweryAsync(
        AddBrewery add,
        string name,
        [Description("The country, as its two-letter code in lowercase, such as be")] Country country,
        [Description("The address of the page where you read it")] string source,
        CancellationToken cancellationToken)
    {
        var (answer, brewery) = await add.ExecuteAsync(name, country, source, cancellationToken);
        return brewery is { } id ? new NewBrewery(id.Value) : throw Refuse(answer, "a brewery");
    }

    [McpServerTool(Name = "add_beer", Title = "Add a beer", Destructive = false, Idempotent = false, OpenWorld = false)]
    [Description("Adds a beer that the catalog does not have. Look for it with search_beers first, under each of its names. It has no barcode: only a scan or the admin brings one. Leave out what the page does not say, then fill the rest with complete_beer.")]
    public static async Task<NewBeer> AddBeerAsync(
        AddBeer add,
        [Description("The full name, with the brand, such as La Goudale Blonde")] string name,
        [Description("The address of the page where you read all of this")] string source,
        CancellationToken cancellationToken,
        [Description("The brand, such as La Goudale")] string? brand = null,
        [Description("What tells this beer from the others of the brand, such as Blonde")] string? variant = null,
        BeerColor? color = null)
    {
        ProposedFact?[] proposed =
        [
            Propose(CatalogField.Brand, brand, source),
            Propose(CatalogField.Variant, variant, source),
            Propose(CatalogField.Color, color?.ToString(), source),
        ];
        var (answer, beer) = await add.ExecuteAsync(
            name,
            [.. proposed.OfType<ProposedFact>()],
            source,
            cancellationToken);
        return beer is { } id ? new NewBeer(id.Value) : throw Refuse(answer, "a beer");
    }

    [McpServerTool(Name = "undo_written_data", Title = "Undo a written value", Destructive = true, Idempotent = true, OpenWorld = false)]
    [Description("Takes back one value written with these tools, by its factId. The blank comes back. Undoing the name of a beer or of a brewery that you added removes it.")]
    public static async Task<string> UndoAsync(
        UndoFact undo,
        [Description("The factId, from list_written_data, read_beer or read_brewery")] Guid factId,
        CancellationToken cancellationToken) =>
        await undo.ExecuteAsync(new FactId(factId), cancellationToken) switch
        {
            UndoAnswer.Undone => "Done.",
            UndoAnswer.ChangedSince => throw new McpException("The value was corrected since, so it stays."),
            UndoAnswer.BreweryInUse => throw new McpException("A beer uses this brewery. Undo the brewery of the beer first."),
            UndoAnswer.BeerInUse => throw new McpException("The app already uses this beer, so it stays."),
            _ => throw new McpException("No written value has this factId."),
        };

    private static McpException Refuse(AddEntryAnswer answer, string entry) => new(answer switch
    {
        AddEntryAnswer.NameTaken => $"The catalog already has {entry} with this name.",
        AddEntryAnswer.InvalidSource => "This source is not an address that can be used.",
        AddEntryAnswer.InvalidValue => "The brand or the variant is not valid.",
        _ => "This name is not valid.",
    });

    private async Task<IReadOnlyList<AnsweredFact>> CompleteAsync(
        EntryId entry,
        IReadOnlyList<ProposedFact?> proposed,
        CancellationToken cancellationToken)
    {
        var facts = proposed.OfType<ProposedFact>().ToList();
        return facts is []
            ? throw new McpException("Give one value at least.")
            : await complete.ExecuteAsync(entry, facts, cancellationToken)
                ?? throw new McpException("Nothing in the catalog has this id.");
    }

    private static ProposedFact? Propose(CatalogField field, string? value, string? source) =>
        value is null ? null : new ProposedFact(field, value, source);

    private static ProposedFact? ProposeStory(SourcedStory? story) =>
        story is null ? null : new ProposedFact(CatalogField.Story, EntryContent.Join(story.French, story.English), story.Source);
}
