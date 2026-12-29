using Decaps.Domain.Usage;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class WeekTotalsConfiguration : IEntityTypeConfiguration<WeekTotals>
{
    public void Configure(EntityTypeBuilder<WeekTotals> builder)
    {
        builder.ToTable("week_totals");
        builder.HasKey(totals => totals.StartsAt);
    }
}
