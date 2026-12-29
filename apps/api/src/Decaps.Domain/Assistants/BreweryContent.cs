using System.Globalization;
using Decaps.Domain.Breweries;

namespace Decaps.Domain.Assistants;

public sealed record BreweryContent(Brewery Brewery, bool IsUsed) : EntryContent
{
    public override UndoAnswer? KeptBecause => IsUsed ? UndoAnswer.BreweryInUse : null;

    public override string? Read(CatalogField field) => field switch
    {
        CatalogField.Name => Brewery.Name,
        CatalogField.City => Brewery.City,
        CatalogField.FoundedIn => Brewery.FoundedIn?.ToString(CultureInfo.InvariantCulture),
        CatalogField.Story => Write(Brewery.Story),
        _ => null,
    };

    public override EntryContent? Fill(CatalogField field, string value)
    {
        var filled = field switch
        {
            CatalogField.City => Brewery with { City = value },
            CatalogField.FoundedIn when int.TryParse(value, CultureInfo.InvariantCulture, out var year) =>
                Brewery with { FoundedIn = year },
            CatalogField.Story when ReadStory(value) is { } story => Brewery with { Story = story },
            _ => null,
        };
        return filled is not null
            && Brewery.Describe(filled.Id, filled.Name, filled.Country, filled.City, filled.FoundedIn, filled.Story)
                is { } valid
                ? this with { Brewery = valid }
                : null;
    }

    public override EntryContent Empty(CatalogField field) => field switch
    {
        CatalogField.City => this with { Brewery = Brewery with { City = null } },
        CatalogField.FoundedIn => this with { Brewery = Brewery with { FoundedIn = null } },
        _ => this with { Brewery = Brewery with { Story = null } },
    };
}
