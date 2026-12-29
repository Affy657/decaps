using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class BeerConfiguration : IEntityTypeConfiguration<Beer>
{
    public const string NameKey = "NameKey";

    private const string FormerPhoto = "Photo";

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
        builder.Property<PhotoName?>(FormerPhoto);
        builder.Ignore(beer => beer.MainPhoto);
        builder.OwnsMany(beer => beer.Photos, ConfigurePhotos);
    }

    private static void ConfigurePhotos(OwnedNavigationBuilder<Beer, BeerPhoto> photos)
    {
        const string Beer = "BeerId";

        photos.ToTable("beer_photos");
        photos.WithOwner().HasForeignKey(Beer);
        photos.HasKey(Beer, nameof(BeerPhoto.Format));
    }
}
