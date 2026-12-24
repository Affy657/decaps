using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class LoginCodeConfiguration : IEntityTypeConfiguration<LoginCode>
{
    public void Configure(EntityTypeBuilder<LoginCode> builder)
    {
        builder.HasKey(code => code.Id);
        builder.Property(code => code.CodeHash).HasMaxLength(DomainValues.HashLength);
        builder.HasIndex(code => new { code.EmailHash, code.SentAt });
        builder.HasIndex(code => code.SentAt);
    }
}
