using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class BeerCodeConfiguration : IEntityTypeConfiguration<BeerCode>
{
    private const string BeerOrPack =
        "CASE WHEN is_pack THEN format IS NULL AND volume_centiliters IS NULL ELSE beer_id IS NOT NULL END";

    public void Configure(EntityTypeBuilder<BeerCode> builder)
    {
        builder.HasKey(code => code.Gtin);
        builder.Property(code => code.VolumeCentiliters).HasPrecision(5, 1);
        builder.Property(code => code.BeerId).IsConcurrencyToken();
        builder.Property(code => code.FormatPickedBy).IsConcurrencyToken();
        builder.HasOne<Beer>().WithMany().HasForeignKey(code => code.BeerId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Member>().WithMany().HasForeignKey(code => code.FormatPickedBy).OnDelete(DeleteBehavior.SetNull);
        builder.ToTable(table => table.HasCheckConstraint("ck_beer_codes_beer_or_pack", BeerOrPack));
    }
}
