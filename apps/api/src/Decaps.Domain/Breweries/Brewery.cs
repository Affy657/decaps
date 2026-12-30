using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Domain.Breweries;

public sealed record Brewery
{
    private const int EarliestYear = 1000;
    private const int LatestYear = 2099;

    public required BreweryId Id { get; init; }

    public required string Name { get; init; }

    public required Country Country { get; init; }

    public string? City { get; init; }

    public int? FoundedIn { get; init; }

    public Story? Story { get; init; }

    public Coordinates? Coordinates { get; init; }

    public PhotoName? Logo { get; init; }

    public static Brewery? Describe(
        BreweryId id,
        string? name,
        Country country,
        string? city,
        int? foundedIn,
        Story? story,
        Coordinates? coordinates = null)
    {
        if (!BeerText.TryCreate(name, out var validName)
            || !IsCityOrUnknown(city)
            || foundedIn is < EarliestYear or > LatestYear)
        {
            return null;
        }

        return new Brewery
        {
            Id = id,
            Name = validName.Value,
            Country = country,
            City = city?.Trim(),
            FoundedIn = foundedIn,
            Story = story,
            Coordinates = coordinates,
        };
    }

    private static bool IsCityOrUnknown(string? city) => city is null || BeerText.TryCreate(city, out _);
}
