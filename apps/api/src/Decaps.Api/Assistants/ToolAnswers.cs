using System.ComponentModel;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;
using Decaps.Application.CatalogGaps;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Api.Assistants;

public sealed record IncompleteBeer(
    Guid Id,
    string Name,
    IReadOnlyList<BeerGap> Missing,
    [property: Description("When a member added this beer. Absent from the others")] DateTimeOffset? AddedAt,
    [property: Description("True while nobody has checked the name that the member typed")] bool ToCheck)
{
    public static IncompleteBeer From(BeerToComplete beer) =>
        new(beer.Beer.Id.Value, beer.Beer.Name, beer.FindFillableGaps(), beer.AddedAt, beer.IsToCheck);
}

public sealed record IncompleteBrewery(Guid Id, string Name, IReadOnlyList<BreweryGap> Missing)
{
    public static IncompleteBrewery From(BreweryToComplete brewery) =>
        new(brewery.Brewery.Id.Value, brewery.Brewery.Name, brewery.FindGaps());
}

public sealed record MissingData(
    int BeerCount,
    IReadOnlyList<IncompleteBeer> Beers,
    int BreweryCount,
    IReadOnlyList<IncompleteBrewery> Breweries)
{
    public static MissingData From(FoundGaps found) => new(
        found.BeerCount,
        [.. found.Beers.Select(IncompleteBeer.From)],
        found.BreweryCount,
        [.. found.Breweries.Select(IncompleteBrewery.From)]);
}

public sealed record FoundBeer(Guid Id, string Name, string? Brand, string? Variant)
{
    public static FoundBeer From(CatalogEntry entry) =>
        new(entry.Beer.Id.Value, entry.Beer.Name, entry.Beer.Brand, entry.Beer.Variant);
}

public sealed record FoundBrewery(Guid Id, string Name, Country Country, string? City, int? FoundedIn)
{
    public static FoundBrewery From(Brewery brewery) =>
        new(brewery.Id.Value, brewery.Name, brewery.Country, brewery.City, brewery.FoundedIn);
}

public sealed record FilledValue(
    Guid FactId,
    CatalogField Field,
    string Value,
    string Source,
    DateTimeOffset FilledAt,
    bool IsUndone)
{
    public static FilledValue From(CatalogFact fact) =>
        new(fact.Id.Value, fact.Field, fact.Value, fact.Source, fact.FilledAt, fact.IsUndone);
}

public sealed record WrittenValue(string EntryName, FilledValue Written)
{
    public static WrittenValue From(WrittenFact written) => new(written.EntryName, FilledValue.From(written.Fact));
}

public sealed record WrittenData(int Count, IReadOnlyList<WrittenValue> Latest)
{
    public static WrittenData From(WrittenFacts written) =>
        new(written.Count, [.. written.Latest.Select(WrittenValue.From)]);
}

public sealed record EntryDetails(
    string Name,
    [property: Description("The country of a brewery, as a code of two letters")] Country? Country,
    IReadOnlyDictionary<string, string> Known,
    IReadOnlyList<FilledValue> Written,
    [property: Description("The barcodes of a beer, on 14 digits. The zeros in front may not be printed")]
    IReadOnlyList<string>? Codes = null);

public sealed record SourcedText(
    string Value,
    [property: Description("The address of the page where you read this value")] string Source);

public sealed record SourcedStyle(
    BeerStyle Value,
    [property: Description("The address of the page where you read this value")] string Source);

public sealed record SourcedColor(
    BeerColor Value,
    [property: Description("The address of the page where you read this value")] string Source);

public sealed record SourcedAlcohol(
    [property: Description("In percent by volume, with one decimal at most, such as 6.5")] decimal Value,
    [property: Description("The address of the page where you read this value")] string Source);

public sealed record SourcedYear(
    int Value,
    [property: Description("The address of the page where you read this value")] string Source);

public sealed record SourcedBrewery(
    [property: Description("The id of a brewery, from list_breweries or add_brewery")] Guid BreweryId,
    [property: Description("The address of the page where you read this value")] string Source);

public sealed record SourcedStory(
    [property: Description("One or two sentences in French, in your own words, 600 characters at most, on one line")]
    string French,
    [property: Description("The same story in English")] string English,
    [property: Description("The address of the page where you read this value")] string Source);

public sealed record BeerValues(
    [property: Description("The brand, such as La Goudale")] SourcedText? Brand = null,
    [property: Description("What tells this beer from the others of the brand, such as Blonde")] SourcedText? Variant = null,
    SourcedStyle? Style = null,
    SourcedColor? Color = null,
    SourcedAlcohol? AlcoholByVolume = null,
    SourcedBrewery? Brewery = null,
    SourcedStory? Story = null);

public sealed record BreweryValues(
    SourcedText? City = null,
    [property: Description("The year of the foundation")] SourcedYear? FoundedIn = null,
    SourcedStory? Story = null);

public sealed record NewBrewery(Guid BreweryId);
