using System.ComponentModel;
using System.Globalization;
using Decaps.Application.Additions;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;
using Decaps.Application.CatalogGaps;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using ModelContextProtocol;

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

public sealed record FoundBeer(
    Guid Id,
    string Name,
    string? Brand,
    string? Variant,
    [property: Description("True for a beer without alcohol, which is never the same beer as the one with alcohol")]
    bool AlcoholFree)
{
    public static FoundBeer From(CatalogEntry entry) =>
        From(entry.Beer);

    public static FoundBeer From(Beer beer) => new(beer.Id.Value, beer.Name, beer.Brand, beer.Variant, beer.IsAlcoholFree);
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
    IReadOnlyList<string>? Codes = null,
    [property: Description("The barcodes of its packs, on 14 digits")] IReadOnlyList<string>? PackCodes = null);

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

public sealed record SourcedCoordinates(
    [property: Description("In decimal degrees, positive in the north, such as 50.63")] decimal Latitude,
    [property: Description("In decimal degrees, positive in the east, such as 3.06")] decimal Longitude,
    [property: Description("The address of the page where you read this value")] string Source)
{
    public string Write() => string.Create(CultureInfo.InvariantCulture, $"{Latitude}, {Longitude}");
}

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
    SourcedStory? Story = null,
    [property: Description("Where the beer is brewed, for the map of the members. The middle of the town is enough. Make sure that it is the right town of this name, and not the one of the head office")]
    SourcedCoordinates? Coordinates = null);

public sealed record ShownBeer(
    [property: Description("The id of the beer")] Guid Id,
    [property: Description("Its name, exactly as read_beer gives it")] string Name)
{
    public NamedBeer ToNamed() => new(new BeerId(Id), Name);
}

public sealed record CorrectedCan(
    [property: Description("The whole name, such as 1664 Blonde")] string? Name = null,
    [property: Description("The brand, such as La Goudale")] string? Brand = null,
    [property: Description("What tells this beer from the others of the brand, such as Blonde")] string? Variant = null,
    [property: Description("In percent by volume, with one decimal at most, such as 6.5")] decimal? AlcoholByVolume = null,
    [property: Description("Can or bottle, with its size")] BeerFormat? Format = null)
{
    public CanFacts ToFacts() =>
        AlcoholByVolume is { } strength && !AlcoholContent.IsValid(strength)
            ? throw NotValid()
            : new CanFacts(Read(Name), Read(Brand), Read(Variant), AlcoholByVolume, Format);

    private static BeerText? Read(string? typed) => typed switch
    {
        null => null,
        _ when BeerText.TryCreate(typed, out var text) => text,
        _ => throw NotValid(),
    };

    private static McpException NotValid() => new(
        "A name, a brand or a variant has 1 to 160 characters, and a strength is between 0 and 100 with one decimal.");
}

public sealed record NewBeer(Guid BeerId);

public sealed record NewBrewery(Guid BreweryId);

public sealed record KnownCode(
    [property: Description("On 14 digits. The zeros in front may not be printed")] string Code,
    FoundBeer? Beer)
{
    public static KnownCode From(CatalogMatch match) =>
        new(match.Code.Gtin.Value, match.Beer is null ? null : FoundBeer.From(match.Beer));
}

public sealed record AddedEntry(
    Guid Id,
    AdditionKind Kind,
    [property: Description("The barcode that was read, on 14 digits. The zeros in front may not be printed")]
    string Code,
    FoundBeer Beer,
    [property: Description("The name that the member read on the label, when the beer was written ahead: another beer than the one of the catalog means a wrong barcode")]
    string? TypedName,
    [property: Description("The brewery or the country, as it was read on the label")] string? Origin,
    BeerFormat? Format,
    [property: Description("True when show_addition_photo can show what the member photographed")] bool HasPhoto,
    [property: Description("True when show_addition_photo also shows the back of the can, where the barcode, the strength and the brewery are printed")]
    bool HasBackPhoto,
    [property: Description("True when the catalog already shows a photo of this format: publish the new one only if it is better, as it replaces the other")]
    bool ReplacesPhoto,
    DateTimeOffset AddedAt,
    [property: Description("Beers of the catalog with a close name: this one may be a duplicate")]
    IReadOnlyList<FoundBeer> LookAlikes,
    [property: Description("A known barcode with the same end: one of the two was probably misread")]
    KnownCode? SimilarCode)
{
    public static AddedEntry From(ExaminedAddition examined)
    {
        var (addition, beer, code, _) = examined.ToCheck;
        var format = code?.Format ?? addition.Format;
        return new AddedEntry(
            addition.Id.Value,
            addition.Kind,
            addition.Gtin.Value,
            FoundBeer.From(beer),
            addition.TypedName?.Value,
            addition.Origin?.Value,
            format,
            addition.Photo is not null,
            addition.BackPhoto is not null,
            addition.IsPhoto && format is { } shown && beer.PhotoOf(shown) is not null,
            addition.AddedAt,
            [.. examined.LookAlikes.Select(FoundBeer.From)],
            examined.SimilarCode is null ? null : KnownCode.From(examined.SimilarCode));
    }
}
