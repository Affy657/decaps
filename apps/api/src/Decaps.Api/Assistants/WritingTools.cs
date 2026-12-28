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
        [Description("The brand, such as La Goudale")] SourcedText? brand = null,
        [Description("What tells this beer from the others of the brand, such as Blonde")] SourcedText? variant = null,
        SourcedStyle? style = null,
        SourcedColor? color = null,
        SourcedAlcohol? alcoholByVolume = null,
        SourcedBrewery? brewery = null,
        SourcedStory? story = null,
        CancellationToken cancellationToken = default) =>
        CompleteAsync(
            new EntryId.OfBeer(new BeerId(beerId)),
            [
                Propose(CatalogField.Brand, brand?.Value, brand?.Source),
                Propose(CatalogField.Variant, variant?.Value, variant?.Source),
                Propose(CatalogField.Style, style?.Value.ToString(), style?.Source),
                Propose(CatalogField.Color, color?.Value.ToString(), color?.Source),
                Propose(
                    CatalogField.AlcoholByVolume,
                    alcoholByVolume?.Value.ToString(CultureInfo.InvariantCulture),
                    alcoholByVolume?.Source),
                Propose(CatalogField.Brewery, brewery?.BreweryId.ToString(), brewery?.Source),
                ProposeStory(story),
            ],
            cancellationToken);

    [McpServerTool(Name = "complete_brewery", Title = "Complete a brewery", Destructive = false, Idempotent = true, OpenWorld = false)]
    [Description("Fills the blanks of a brewery, each with its source. Give only what you found. The answer says, for each value, whether it was filled, and otherwise why it was not.")]
    public Task<IReadOnlyList<AnsweredFact>> CompleteBreweryAsync(
        [Description("The id of the brewery")] Guid breweryId,
        SourcedText? city = null,
        [Description("The year of the foundation")] SourcedYear? foundedIn = null,
        SourcedStory? story = null,
        CancellationToken cancellationToken = default) =>
        CompleteAsync(
            new EntryId.OfBrewery(new BreweryId(breweryId)),
            [
                Propose(CatalogField.City, city?.Value, city?.Source),
                Propose(
                    CatalogField.FoundedIn,
                    foundedIn?.Value.ToString(CultureInfo.InvariantCulture),
                    foundedIn?.Source),
                ProposeStory(story),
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
        return brewery is { } id
            ? new NewBrewery(id.Value)
            : throw new McpException(answer switch
            {
                AddBreweryAnswer.NameTaken => "The catalog already has a brewery with this name.",
                AddBreweryAnswer.InvalidSource => "This source is not an address that can be used.",
                _ => "This name is not valid.",
            });
    }

    [McpServerTool(Name = "undo_written_data", Title = "Undo a written value", Destructive = true, Idempotent = true, OpenWorld = false)]
    [Description("Takes back one value written with these tools, by its factId. The blank comes back. Undoing the name of a brewery that you added removes this brewery.")]
    public static async Task<string> UndoAsync(
        UndoFact undo,
        [Description("The factId, from list_written_data, read_beer or read_brewery")] Guid factId,
        CancellationToken cancellationToken) =>
        await undo.ExecuteAsync(new FactId(factId), cancellationToken) switch
        {
            UndoAnswer.Undone => "Done.",
            UndoAnswer.ChangedSince => throw new McpException("The value was corrected since, so it stays."),
            UndoAnswer.InUse => throw new McpException("A beer uses this brewery. Undo the brewery of the beer first."),
            _ => throw new McpException("No written value has this factId."),
        };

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
