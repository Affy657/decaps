using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class AdminKeyConfiguration : IEntityTypeConfiguration<AdminKey>
{
    private const int SealedLength = 64;

    public void Configure(EntityTypeBuilder<AdminKey> builder)
    {
        builder.HasKey(key => key.EmailHash);
        builder.Property(key => key.SealedSecret).HasMaxLength(SealedLength);
        builder.Property(key => key.SealedProposal).HasMaxLength(SealedLength);
        builder.PrimitiveCollection(key => key.RecoveryCodeHashes);
        builder.Ignore(key => key.IsSetUp);
    }
}
