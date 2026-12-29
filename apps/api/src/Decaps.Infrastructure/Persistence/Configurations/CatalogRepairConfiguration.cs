using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class CatalogRepairConfiguration : IEntityTypeConfiguration<CatalogRepair>
{
    public void Configure(EntityTypeBuilder<CatalogRepair> builder)
    {
        builder.HasKey(repair => repair.Id);
        builder.Property(repair => repair.BeerName).HasMaxLength(BeerText.MaximumLength);
        builder.PrimitiveCollection(repair => repair.Codes)
            .ElementType(code => code.HasConversion<DomainValues.GtinConverter>().HasMaxLength(DomainValues.GtinLength));
        builder.Property(repair => repair.Before).HasMaxLength(BeerText.MaximumLength);
        builder.HasOne<Beer>().WithMany().HasForeignKey(repair => repair.BeerId).OnDelete(DeleteBehavior.SetNull);
        builder.HasIndex(repair => repair.RepairedAt);
    }
}
