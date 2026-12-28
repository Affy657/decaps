using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class CheerConfiguration : IEntityTypeConfiguration<Cheer>
{
    public void Configure(EntityTypeBuilder<Cheer> builder)
    {
        builder.ToTable("cheers", table => table.HasCheckConstraint("ck_cheers_yourself", "member_id <> friend_id"));
        builder.HasKey(cheer => new { cheer.FriendId, cheer.ScanId, cheer.MemberId });
        builder.HasOne<Member>().WithMany().HasForeignKey(cheer => cheer.FriendId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Member>().WithMany().HasForeignKey(cheer => cheer.MemberId).OnDelete(DeleteBehavior.Cascade);
    }
}
