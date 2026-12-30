using Decaps.Domain.Beers;
using Decaps.Domain.Series;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class SeriesBeerConfiguration : IEntityTypeConfiguration<SeriesBeer>
{
    public void Configure(EntityTypeBuilder<SeriesBeer> builder)
    {
        builder.ToTable("series_beers");
        builder.HasKey(beer => new { beer.SeriesId, beer.BeerId });
        builder.Property(beer => beer.JoinedAt).HasDefaultValueSql("now()");
        builder.HasOne<Beer>().WithMany().HasForeignKey(beer => beer.BeerId).OnDelete(DeleteBehavior.Cascade);
    }
}
