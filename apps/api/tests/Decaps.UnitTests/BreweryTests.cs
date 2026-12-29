using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.UnitTests;

public sealed class BreweryTests
{
    private static readonly BreweryId Id = new(Guid.CreateVersion7());
    private static readonly Coordinates Brussels = Coordinates.Of(50.84676m, 4.35244m)!;
    private static readonly Story Story = Story.Tell("Née d'une blague.", "Born as a joke.")!;

    [Fact]
    public void Describes_a_brewery()
    {
        Brewery.Describe(Id, " Brasserie du Canular ", Country.Be, " Bruxelles ", 1987, Story, Brussels).Should().Be(new Brewery
        {
            Id = Id,
            Name = "Brasserie du Canular",
            Country = Country.Be,
            City = "Bruxelles",
            FoundedIn = 1987,
            Story = Story,
            Coordinates = Brussels,
        });
    }

    [Fact]
    public void Knows_a_brewery_by_its_name_and_its_country_alone()
    {
        Brewery.Describe(Id, "Brasserie du Canular", Country.Fr, city: null, foundedIn: null, story: null)
            .Should().NotBeNull();
    }

    [Theory]
    [InlineData(null, "Bruxelles", 1987)]
    [InlineData(" ", "Bruxelles", 1987)]
    [InlineData("Brasserie du Canular", " ", 1987)]
    [InlineData("Brasserie du Canular", "Bruxelles", 999)]
    [InlineData("Brasserie du Canular", "Bruxelles", 2100)]
    public void Refuses_a_wrong_fact(string? name, string? city, int? foundedIn)
    {
        Brewery.Describe(Id, name, Country.Be, city, foundedIn, story: null).Should().BeNull();
    }
}
