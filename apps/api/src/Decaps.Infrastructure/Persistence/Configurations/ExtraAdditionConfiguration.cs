using Decaps.Domain.Extras;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class ExtraAdditionConfiguration : IEntityTypeConfiguration<ExtraAddition>
{
    public void Configure(EntityTypeBuilder<ExtraAddition> builder)
    {
        builder.HasKey(addition => addition.Id);
        builder.IsReviewed();
        builder.HasIndex(addition => new { addition.MemberId, addition.AddedAt });
        builder.HasOne<Extra>().WithMany().HasForeignKey(addition => addition.ExtraId).OnDelete(DeleteBehavior.SetNull);
    }
}
