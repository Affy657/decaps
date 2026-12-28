using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class CatalogFactConfiguration : IEntityTypeConfiguration<CatalogFact>
{
    public void Configure(EntityTypeBuilder<CatalogFact> builder)
    {
        builder.HasKey(fact => fact.Id);
        builder.Property(fact => fact.Value).HasMaxLength(CatalogFact.ValueLength);
        builder.Property(fact => fact.Source).HasMaxLength(FactSource.MaximumLength);
        builder.HasOne<Beer>().WithMany().HasForeignKey(fact => fact.BeerId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Brewery>().WithMany().HasForeignKey(fact => fact.BreweryId).OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(fact => fact.FilledAt);
        builder.ToTable(table => table.HasCheckConstraint(
            "ck_catalog_facts_one_entry",
            "num_nonnulls(beer_id, brewery_id) = 1"));
    }
}
