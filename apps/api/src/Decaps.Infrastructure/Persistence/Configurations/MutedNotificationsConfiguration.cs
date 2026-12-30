using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class MutedNotificationsConfiguration : IEntityTypeConfiguration<MutedNotifications>
{
    public void Configure(EntityTypeBuilder<MutedNotifications> builder)
    {
        builder.HasKey(muted => muted.MemberId);
        builder.PrimitiveCollection(muted => muted.Kinds).ElementType(kind => kind.HasConversion<string>());
        builder.HasOne<Member>().WithOne()
            .HasForeignKey<MutedNotifications>(muted => muted.MemberId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
