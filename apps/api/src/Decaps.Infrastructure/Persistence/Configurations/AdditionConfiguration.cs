using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class AdditionConfiguration : IEntityTypeConfiguration<Addition>
{
    public const string AnnouncedAt = nameof(AnnouncedAt);

    public void Configure(EntityTypeBuilder<Addition> builder)
    {
        builder.HasKey(addition => addition.Id);
        builder.IsReviewed();
        builder.Property<DateTimeOffset?>(AnnouncedAt);
        builder.Property(addition => addition.Origin).HasMaxLength(BeerLabel.LongestText);
        builder.HasIndex(addition => new { addition.MemberId, addition.AddedAt });
        builder.HasOne<Beer>().WithMany().HasForeignKey(addition => addition.BeerId).OnDelete(DeleteBehavior.SetNull);
    }
}
