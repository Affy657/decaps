using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class CodeClaimConfiguration : IEntityTypeConfiguration<CodeClaim>
{
    public void Configure(EntityTypeBuilder<CodeClaim> builder)
    {
        builder.HasKey(claim => claim.Id);
        builder.IsReviewed();
        builder.HasIndex(claim => new { claim.MemberId, claim.Gtin })
            .IsUnique()
            .HasFilter(ContributionConfiguration.IsOpen);
        builder.HasOne<Beer>().WithMany().HasForeignKey(claim => claim.BeerId).OnDelete(DeleteBehavior.ClientSetNull);
    }
}
