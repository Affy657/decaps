using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class ReceivedNotificationConfiguration : IEntityTypeConfiguration<ReceivedNotification>
{
    public const string SeenAt = nameof(SeenAt);

    public void Configure(EntityTypeBuilder<ReceivedNotification> builder)
    {
        builder.Property<DateTimeOffset?>(SeenAt);
        builder.HasIndex(received => new { received.RecipientId, received.ReceivedAt });
        builder.HasOne<Member>().WithMany().HasForeignKey(received => received.RecipientId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Member>().WithMany().HasForeignKey(received => received.SenderId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Beer>().WithMany().HasForeignKey(received => received.BeerId).OnDelete(DeleteBehavior.Cascade);
    }
}
