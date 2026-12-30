using AwesomeAssertions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Photos;

namespace Decaps.UnitTests;

public sealed class FilledEntryTests
{
    private const string Source = "https://brasserie.example/blonde";

    private static readonly DateTimeOffset Now = new(2026, 12, 28, 21, 0, 0, TimeSpan.Zero);
    private static readonly BreweryId Maker = new(Guid.CreateVersion7());
    private static readonly Beer Unknown = new() { Id = new BeerId(Guid.CreateVersion7()), Name = "Mystère" };

    public static TheoryData<CatalogField, string, string> BeerValues => new()
    {
        { CatalogField.Brand, " Postiche ", "Postiche" },
        { CatalogField.Variant, "Blonde", "Blonde" },
        { CatalogField.Style, "paleAle", "PaleAle" },
        { CatalogField.Color, "amber", "Amber" },
        { CatalogField.AlcoholByVolume, "6.50", "6.5" },
        { CatalogField.AlcoholByVolume, "0", "0" },
        { CatalogField.Brewery, Maker.Value.ToString(), Maker.Value.ToString() },
        { CatalogField.Story, "Née ici.\nBorn here.", "Née ici.\nBorn here." },
    };

    public static TheoryData<CatalogField, string, string> BreweryValues => new()
    {
        { CatalogField.City, " Lille ", "Lille" },
        { CatalogField.FoundedIn, "1857", "1857" },
        { CatalogField.Coordinates, "50.63, 3.06000", "50.63, 3.06" },
        { CatalogField.Story, "Née ici.\nBorn here.", "Née ici.\nBorn here." },
    };

    public static TheoryData<CatalogField, string?> WrongBeerValues => new()
    {
        { CatalogField.Brand, null },
        { CatalogField.Brand, " " },
        { CatalogField.Variant, new string('a', 161) },
        { CatalogField.Style, "pils" },
        { CatalogField.Style, "1" },
        { CatalogField.Color, "green" },
        { CatalogField.AlcoholByVolume, "101" },
        { CatalogField.AlcoholByVolume, "strong" },
        { CatalogField.Brewery, "Postiche" },
        { CatalogField.Story, "Only one language" },
        { CatalogField.Story, "Three\nshort\nlines" },
        { CatalogField.City, "Lille" },
        { CatalogField.FoundedIn, "1857" },
    };

    [Theory]
    [MemberData(nameof(BeerValues))]
    public void Fills_a_blank_of_a_beer_then_takes_it_back(CatalogField field, string typed, string kept) =>
        FillThenUndo(OfBeer(Unknown), field, typed, kept);

    [Theory]
    [MemberData(nameof(BreweryValues))]
    public void Fills_a_blank_of_a_brewery_then_takes_it_back(CatalogField field, string typed, string kept) =>
        FillThenUndo(OfBrewery(), field, typed, kept);

    [Theory]
    [MemberData(nameof(WrongBeerValues))]
    public void Refuses_a_value_that_does_not_fit_a_beer(CatalogField field, string? value)
    {
        var entry = OfBeer(Unknown);

        entry.Fill(field, value, Source, Now).Should().Be(FactAnswer.InvalidValue);

        entry.Facts.Should().BeEmpty();
        entry.Content.Should().Be(OfBeer(Unknown).Content);
    }

    [Theory]
    [InlineData(CatalogField.FoundedIn, "999")]
    [InlineData(CatalogField.FoundedIn, "2100")]
    [InlineData(CatalogField.FoundedIn, "long ago")]
    [InlineData(CatalogField.Coordinates, "Lille")]
    [InlineData(CatalogField.Coordinates, "91, 3")]
    [InlineData(CatalogField.Brand, "Postiche")]
    public void Refuses_a_value_that_does_not_fit_a_brewery(CatalogField field, string value) =>
        OfBrewery().Fill(field, value, Source, Now).Should().Be(FactAnswer.InvalidValue);

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("the label")]
    [InlineData("ftp://brasserie.example/blonde")]
    [InlineData("javascript:alert(1)")]
    [InlineData("https://someone:secret@brasserie.example/")]
    [InlineData("https://world.openfoodfacts.org/product/1")]
    [InlineData("https://openfoodfacts.org/product/1")]
    [InlineData("https://fr.OpenBeautyFacts.org/product/1")]
    [InlineData("https://www.foodfactor.net/1")]
    [InlineData("https://world.openfoodfacts.org./product/1")]
    [InlineData("https://web.archive.example/web/2026/https://world.OpenFoodFacts.org/product/1")]
    public void Refuses_a_value_without_a_source_that_can_be_opened_and_used(string? source) =>
        OfBeer(Unknown).Fill(CatalogField.Brand, "Postiche", source, Now).Should().Be(FactAnswer.InvalidSource);

    [Fact]
    public void Refuses_a_source_that_is_too_long() =>
        OfBeer(Unknown)
            .Fill(CatalogField.Brand, "Postiche", $"https://brasserie.example/{new string('a', 500)}", Now)
            .Should().Be(FactAnswer.InvalidSource);

    [Fact]
    public void Never_replaces_what_is_already_known()
    {
        var entry = OfBeer(Unknown with { Brand = "Postiche" });

        entry.Fill(CatalogField.Brand, "Another", Source, Now).Should().Be(FactAnswer.AlreadyKnown);

        entry.Content.Read(CatalogField.Brand).Should().Be("Postiche");
        entry.Fill(CatalogField.Name, "Another", Source, Now).Should().Be(FactAnswer.AlreadyKnown);
        OfBrewery().Fill(CatalogField.Name, "Another", Source, Now).Should().Be(FactAnswer.AlreadyKnown);
    }

    [Fact]
    public void Never_writes_again_a_value_that_was_taken_back()
    {
        var entry = OfBeer(Unknown);
        entry.Fill(CatalogField.Brand, "Postiche", Source, Now);
        entry.Undo(entry.Facts[0].Id, Now);

        entry.Fill(CatalogField.Brand, "Postiche", Source, Now).Should().Be(FactAnswer.UndoneBefore);
        entry.Fill(CatalogField.Brand, "La Postiche", Source, Now).Should().Be(FactAnswer.Filled);
    }

    [Fact]
    public void Leaves_a_value_that_was_corrected_since()
    {
        var fact = CatalogFact.Of(new EntryId.OfBeer(Unknown.Id), CatalogField.Brand, "Postiche", Source, Now);
        var entry = new FilledEntry(
            new EntryId.OfBeer(Unknown.Id),
            new BeerContent(Unknown with { Brand = "Corrected" }, new BeerInfo { BeerId = Unknown.Id }, IsUsed: false),
            [fact]);

        entry.Undo(fact.Id, Now).Should().Be(UndoAnswer.ChangedSince);

        entry.Content.Read(CatalogField.Brand).Should().Be("Corrected");
        fact.UndoneAt.Should().BeNull();
    }

    [Fact]
    public void Answers_the_same_when_a_value_is_taken_back_twice()
    {
        var entry = OfBeer(Unknown);
        entry.Fill(CatalogField.Brand, "Postiche", Source, Now);
        entry.Undo(entry.Facts[0].Id, Now);
        entry.Fill(CatalogField.Brand, "La Postiche", Source, Now);

        entry.Undo(entry.Facts[0].Id, Now.AddDays(1)).Should().Be(UndoAnswer.Undone);

        entry.Facts[0].UndoneAt.Should().Be(Now);
        entry.Content.Read(CatalogField.Brand).Should().Be("La Postiche");
        entry.Undo(new FactId(Guid.NewGuid()), Now).Should().Be(UndoAnswer.NotFound);
    }

    [Fact]
    public void Removes_an_added_brewery_with_everything_written_about_it()
    {
        var entry = AddedBrewery(isUsed: false);
        entry.Fill(CatalogField.City, "Lille", Source, Now);

        entry.Undo(entry.Facts[0].Id, Now).Should().Be(UndoAnswer.Undone);

        entry.IsRemoved.Should().BeTrue();
    }

    [Fact]
    public void Keeps_an_added_brewery_that_a_beer_uses()
    {
        var entry = AddedBrewery(isUsed: true);

        entry.Undo(entry.Facts[0].Id, Now).Should().Be(UndoAnswer.BreweryInUse);

        entry.IsRemoved.Should().BeFalse();
    }

    [Fact]
    public void Keeps_an_added_brewery_that_has_a_logo()
    {
        var shown = Postiche with { Logo = PhotoName.Generate() };
        var entry = AddedBrewery(shown, isUsed: false);

        entry.Undo(entry.Facts[0].Id, Now).Should().Be(UndoAnswer.BreweryInUse);

        entry.IsRemoved.Should().BeFalse();
    }

    [Fact]
    public void Keeps_the_logo_of_a_brewery_that_it_fills()
    {
        var logo = PhotoName.Generate();
        var entry = AddedBrewery(Postiche with { Logo = logo }, isUsed: false);

        entry.Fill(CatalogField.City, "Lille", Source, Now).Should().Be(FactAnswer.Filled);

        ((BreweryContent)entry.Content).Brewery.Logo.Should().Be(logo);
    }

    [Theory]
    [InlineData("Lille", "Another name")]
    [InlineData(null, "Postiche")]
    public void Keeps_an_added_brewery_that_someone_completed_or_renamed(string? city, string written)
    {
        var brewery = Postiche with { City = city };
        var fact = CatalogFact.Of(new EntryId.OfBrewery(Maker), CatalogField.Name, written, Source, Now);
        var renamed = city is null ? brewery with { Name = "Renamed" } : brewery with { Name = written };
        var entry = new FilledEntry(new EntryId.OfBrewery(Maker), new BreweryContent(renamed, IsUsed: false), [fact]);

        entry.Undo(fact.Id, Now).Should().Be(UndoAnswer.ChangedSince);

        entry.IsRemoved.Should().BeFalse();
    }

    [Fact]
    public void Removes_an_added_beer_with_everything_written_about_it()
    {
        var entry = AddedBeer(Unknown, isUsed: false);
        entry.Fill(CatalogField.Brand, "Postiche", Source, Now);

        entry.Undo(entry.Facts[0].Id, Now).Should().Be(UndoAnswer.Undone);

        entry.IsRemoved.Should().BeTrue();
    }

    [Fact]
    public void Keeps_an_added_beer_that_is_in_use()
    {
        var entry = AddedBeer(Unknown, isUsed: true);

        entry.Undo(entry.Facts[0].Id, Now).Should().Be(UndoAnswer.BeerInUse);

        entry.IsRemoved.Should().BeFalse();
    }

    [Fact]
    public void Keeps_an_added_beer_that_someone_completed_or_photographed()
    {
        var photographed = new Beer { Id = Unknown.Id, Name = Unknown.Name };
        photographed.Show(BeerFormat.Can33, PhotoName.Generate());

        UndoNameOf(Unknown with { Brand = "Postiche" }).Should().Be(UndoAnswer.ChangedSince);
        UndoNameOf(photographed).Should().Be(UndoAnswer.BeerInUse);

        static UndoAnswer UndoNameOf(Beer completed)
        {
            var entry = AddedBeer(completed, isUsed: false);
            return entry.Undo(entry.Facts[0].Id, Now);
        }
    }

    [Fact]
    public void Tells_an_addition_that_nobody_touched_from_the_other_beers()
    {
        AddedBeer(Unknown, isUsed: true).IsUntouchedAddition.Should().BeTrue();
        var completed = AddedBeer(Unknown with { Brand = "Postiche" }, isUsed: false);
        completed.IsUntouchedAddition.Should().BeFalse();
        completed.IsAdded.Should().BeTrue();
        OfBeer(Unknown).IsUntouchedAddition.Should().BeFalse();
    }

    private static Brewery Postiche { get; } =
        Brewery.Describe(Maker, "Postiche", Country.Fr, city: null, foundedIn: null, story: null)!;

    private static FilledEntry OfBeer(Beer beer) =>
        new(new EntryId.OfBeer(beer.Id), new BeerContent(beer, new BeerInfo { BeerId = beer.Id }, IsUsed: false), []);

    private static FilledEntry OfBrewery() =>
        new(new EntryId.OfBrewery(Maker), new BreweryContent(Postiche, IsUsed: false), []);

    private static FilledEntry AddedBrewery(bool isUsed) => AddedBrewery(Postiche, isUsed);

    private static FilledEntry AddedBrewery(Brewery brewery, bool isUsed)
    {
        var id = new EntryId.OfBrewery(Maker);
        return new FilledEntry(
            id,
            new BreweryContent(brewery, isUsed),
            [CatalogFact.Of(id, CatalogField.Name, brewery.Name, Source, Now)]);
    }

    private static FilledEntry AddedBeer(Beer beer, bool isUsed)
    {
        var id = new EntryId.OfBeer(beer.Id);
        return new FilledEntry(
            id,
            new BeerContent(beer, new BeerInfo { BeerId = beer.Id }, isUsed),
            [CatalogFact.Of(id, CatalogField.Name, beer.Name, Source, Now)]);
    }

    private static void FillThenUndo(FilledEntry entry, CatalogField field, string typed, string kept)
    {
        var before = entry.Content;

        entry.Fill(field, typed, Source, Now).Should().Be(FactAnswer.Filled);

        entry.Content.Read(field).Should().Be(kept);
        var fact = entry.Facts.Should().ContainSingle().Which;
        (fact.Field, fact.Value, fact.Source, fact.FilledAt).Should().Be((field, kept, Source, Now));

        entry.Undo(fact.Id, Now.AddDays(1)).Should().Be(UndoAnswer.Undone);

        entry.Content.Should().Be(before);
        fact.UndoneAt.Should().Be(Now.AddDays(1));
    }
}
