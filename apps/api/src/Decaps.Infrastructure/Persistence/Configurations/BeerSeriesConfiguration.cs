using Decaps.Domain.Series;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class BeerSeriesConfiguration : IEntityTypeConfiguration<BeerSeries>
{
    public void Configure(EntityTypeBuilder<BeerSeries> builder)
    {
        builder.ToTable("series");
        builder.HasKey(series => series.Id);
        builder.ComplexProperty(series => series.Title);
        builder.ComplexProperty(series => series.Story);
        builder.HasMany(series => series.Beers)
            .WithOne()
            .HasForeignKey(beer => beer.SeriesId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
