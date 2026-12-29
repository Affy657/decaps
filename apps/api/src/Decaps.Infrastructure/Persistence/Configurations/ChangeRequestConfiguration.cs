using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class ChangeRequestConfiguration : IEntityTypeConfiguration<ChangeRequest>
{
    public void Configure(EntityTypeBuilder<ChangeRequest> builder)
    {
        builder.HasKey(request => request.Id);
        builder.IsReviewed();
        builder.IsAnnounced();
        builder.Ignore(request => request.Corrections);
        builder.Property<BeerField>("Field");
        builder.Property<string>("Value").HasMaxLength(BeerText.MaximumLength);
        builder.ComplexCollection<List<BeerCorrection>, BeerCorrection>("OtherCorrections", others =>
        {
            others.ToJson();
            others.Property(correction => correction.Field);
            others.Property(correction => correction.Value);
        });
        builder.HasIndex(request => new { request.MemberId, request.BeerId })
            .IsUnique()
            .HasFilter(ContributionConfiguration.IsOpen);
        builder.HasOne<Beer>().WithMany().HasForeignKey(request => request.BeerId).OnDelete(DeleteBehavior.ClientSetNull);
    }
}
