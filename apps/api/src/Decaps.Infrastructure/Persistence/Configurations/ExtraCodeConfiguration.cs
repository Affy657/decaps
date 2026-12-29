using Decaps.Domain.Extras;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class ExtraCodeConfiguration : IEntityTypeConfiguration<ExtraCode>
{
    public void Configure(EntityTypeBuilder<ExtraCode> builder)
    {
        builder.HasKey(code => code.Gtin);
        builder.HasOne<Extra>().WithMany().HasForeignKey(code => code.ExtraId).OnDelete(DeleteBehavior.Restrict);
    }
}
