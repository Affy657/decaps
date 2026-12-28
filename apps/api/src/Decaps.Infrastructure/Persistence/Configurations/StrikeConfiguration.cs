using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class StrikeConfiguration : IEntityTypeConfiguration<Strike>
{
    public void Configure(EntityTypeBuilder<Strike> builder)
    {
        builder.HasKey(strike => strike.Id);
        builder.Ignore(strike => strike.ExpiresAt);
        builder.HasOne<Member>()
            .WithMany()
            .HasForeignKey(strike => strike.MemberId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
