using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class BreweryConfiguration : IEntityTypeConfiguration<Brewery>
{
    public const string NameKey = "NameKey";

    public void Configure(EntityTypeBuilder<Brewery> builder)
    {
        builder.HasKey(brewery => brewery.Id);
        builder.Property(brewery => brewery.Name).HasMaxLength(BeerText.MaximumLength);
        builder.Property<string>(NameKey).HasComputedColumnSql(WithoutAccentsNorCase.Of("name"), stored: true);
        builder.HasIndex(NameKey).IsUnique();
        builder.Property(brewery => brewery.City).HasMaxLength(BeerText.MaximumLength);
        builder.ComplexProperty(brewery => brewery.Story);
        builder.ComplexProperty(
            brewery => brewery.Coordinates,
            coordinates =>
            {
                coordinates.Property(point => point.Latitude).HasPrecision(Coordinates.Digits, Coordinates.Decimals);
                coordinates.Property(point => point.Longitude).HasPrecision(Coordinates.Digits, Coordinates.Decimals);
            });
    }
}
