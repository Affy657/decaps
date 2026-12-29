using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class CollectedExtraConfiguration : IEntityTypeConfiguration<CollectedExtra>
{
    public void Configure(EntityTypeBuilder<CollectedExtra> builder)
    {
        builder.ToTable("collection_extras");
        builder.HasKey(collected => new { collected.MemberId, collected.ExtraId });
        builder.HasOne<Member>().WithMany().HasForeignKey(collected => collected.MemberId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Extra>().WithMany().HasForeignKey(collected => collected.ExtraId).OnDelete(DeleteBehavior.Restrict);
    }
}
