using Decaps.Domain.Series;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class BeerSeriesConfiguration : IEntityTypeConfiguration<BeerSeries>
{
    public const string Version = "Version";

    private const string TitleKey = "TitleKey";

    public void Configure(EntityTypeBuilder<BeerSeries> builder)
    {
        builder.ToTable("series");
        builder.HasKey(series => series.Id);
        builder.Property(series => series.Category).HasDefaultValue(SeriesCategory.Theme);
        builder.ComplexProperty(series => series.Title);
        builder.Property<string>(TitleKey)
            .HasComputedColumnSql(WithoutAccentsNorCase.Of("title_french"), stored: true);
        builder.HasIndex(TitleKey).IsUnique();
        builder.ComplexProperty(series => series.Story);
        builder.Property<int>(Version).IsConcurrencyToken();
        builder.HasMany(series => series.Beers)
            .WithOne()
            .HasForeignKey(beer => beer.SeriesId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
