using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class ReportConfiguration : IEntityTypeConfiguration<Report>
{
    public void Configure(EntityTypeBuilder<Report> builder)
    {
        builder.HasKey(report => report.Id);
        builder.IsReviewed();
        builder.Property(report => report.Content).HasMaxLength(ProfileDescription.MaximumLength);
        builder.HasIndex(report => new { report.MemberId, report.ReportedMemberId, report.Subject })
            .IsUnique()
            .HasFilter(ContributionConfiguration.IsOpen);
        builder.HasOne<Member>()
            .WithMany()
            .HasForeignKey(report => report.ReportedMemberId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
