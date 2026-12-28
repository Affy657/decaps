using Decaps.Domain.Assistants;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class AssistantAccessConfiguration : IEntityTypeConfiguration<AssistantAccess>
{
    public void Configure(EntityTypeBuilder<AssistantAccess> builder)
    {
        builder.HasKey(access => access.MemberId);
        builder.Property(access => access.Client).HasMaxLength(AssistantAccess.ClientLength);
        builder.Property(access => access.CodeHash).HasMaxLength(DomainValues.HashLength);
        builder.Property(access => access.AccessTokenHash).HasMaxLength(DomainValues.HashLength);
        builder.Property(access => access.RefreshTokenHash).HasMaxLength(DomainValues.HashLength);
        builder.Property(access => access.UsedRefreshTokenHash).HasMaxLength(DomainValues.HashLength);
        builder.HasOne<Member>().WithMany().HasForeignKey(access => access.MemberId).OnDelete(DeleteBehavior.Cascade);
    }
}
