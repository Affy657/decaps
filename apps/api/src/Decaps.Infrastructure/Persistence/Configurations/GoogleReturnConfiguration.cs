using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class GoogleReturnConfiguration : IEntityTypeConfiguration<GoogleReturn>
{
    public void Configure(EntityTypeBuilder<GoogleReturn> builder)
    {
        builder.HasKey(received => received.CodeHash);
        builder.Property(received => received.CodeHash).HasMaxLength(DomainValues.HashLength);
        builder.Property(received => received.SealedEmail).HasMaxLength(GoogleReturn.LongestSealedEmail);
    }
}
