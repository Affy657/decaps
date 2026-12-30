using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class SentNotificationConfiguration : IEntityTypeConfiguration<SentNotification>
{
    public void Configure(EntityTypeBuilder<SentNotification> builder)
    {
        builder.HasKey(sent => new { sent.RecipientId, sent.SenderId, sent.Subject });
        builder.Property(sent => sent.Subject).HasMaxLength(SentNotification.SubjectLength);
        builder.HasOne<Member>().WithMany().HasForeignKey(sent => sent.RecipientId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Member>().WithMany().HasForeignKey(sent => sent.SenderId).OnDelete(DeleteBehavior.Cascade);
    }
}
