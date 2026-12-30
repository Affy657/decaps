using System.Globalization;
using Decaps.Domain.Breweries;

namespace Decaps.Domain.Assistants;

public sealed record BreweryContent(Brewery Brewery, bool IsUsed) : EntryContent
{
    public override UndoAnswer? KeptBecause => IsUsed || Brewery.Logo is not null ? UndoAnswer.BreweryInUse : null;

    public override string? Read(CatalogField field) => field switch
    {
        CatalogField.Name => Brewery.Name,
        CatalogField.City => Brewery.City,
        CatalogField.FoundedIn => Brewery.FoundedIn?.ToString(CultureInfo.InvariantCulture),
        CatalogField.Story => Write(Brewery.Story),
        CatalogField.Coordinates => Brewery.Coordinates?.Write(),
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
            CatalogField.Coordinates when Coordinates.Read(value) is { } coordinates =>
                Brewery with { Coordinates = coordinates },
            _ => null,
        };
        return filled is not null
            && Brewery.Describe(
                filled.Id,
                filled.Name,
                filled.Country,
                filled.City,
                filled.FoundedIn,
                filled.Story,
                filled.Coordinates) is { } valid
                ? this with { Brewery = valid with { Logo = Brewery.Logo } }
                : null;
    }

    public override EntryContent Empty(CatalogField field) => field switch
    {
        CatalogField.City => this with { Brewery = Brewery with { City = null } },
        CatalogField.FoundedIn => this with { Brewery = Brewery with { FoundedIn = null } },
        CatalogField.Coordinates => this with { Brewery = Brewery with { Coordinates = null } },
        _ => this with { Brewery = Brewery with { Story = null } },
    };
}
