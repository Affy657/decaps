using Decaps.Domain.Beers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class BeerConfiguration : IEntityTypeConfiguration<Beer>
{
    public const string NameKey = "NameKey";

    private const int NameLength = BeerText.MaximumLength;

    public void Configure(EntityTypeBuilder<Beer> builder)
    {
        builder.HasKey(beer => beer.Id);
        builder.Property(beer => beer.Name).HasMaxLength(NameLength);
        builder.Property<string>(NameKey).HasComputedColumnSql(WithoutAccentsNorCase.Of("name"), stored: true);
        builder.Property(beer => beer.Brand).HasMaxLength(NameLength);
        builder.Property(beer => beer.Variant).HasMaxLength(NameLength);
        builder.Property(beer => beer.Style).HasMaxLength(NameLength);
        builder.Property(beer => beer.AlcoholByVolume).HasPrecision(4, 1);
    }
}
