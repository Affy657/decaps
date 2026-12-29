using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal static class ContributionConfiguration
{
    public const string AnnouncedAt = nameof(AnnouncedAt);

    public const string IsOpen = "status = 'ToCheck'";

    public static void IsReviewed<TContribution>(this EntityTypeBuilder<TContribution> builder)
        where TContribution : Contribution
    {
        builder.Property(contribution => contribution.Status).IsConcurrencyToken();
        builder.HasOne<Member>()
            .WithMany()
            .HasForeignKey(contribution => contribution.MemberId)
            .OnDelete(DeleteBehavior.SetNull);
    }

    public static void IsAnnounced<TContribution>(this EntityTypeBuilder<TContribution> builder)
        where TContribution : Contribution =>
        builder.Property<DateTimeOffset?>(AnnouncedAt);
}
