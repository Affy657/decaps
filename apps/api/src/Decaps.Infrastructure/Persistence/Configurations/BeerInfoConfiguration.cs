using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class BeerInfoConfiguration : IEntityTypeConfiguration<BeerInfo>
{
    public void Configure(EntityTypeBuilder<BeerInfo> builder)
    {
        builder.HasKey(info => info.BeerId);
        builder.HasOne<Beer>().WithOne().HasForeignKey<BeerInfo>(info => info.BeerId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Brewery>().WithMany().HasForeignKey(info => info.BreweryId).OnDelete(DeleteBehavior.Restrict);
        builder.ComplexProperty(info => info.Story);
    }
}
