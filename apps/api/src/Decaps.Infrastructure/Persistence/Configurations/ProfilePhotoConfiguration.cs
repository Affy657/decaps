using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class ProfilePhotoConfiguration : IEntityTypeConfiguration<ProfilePhoto>
{
    public void Configure(EntityTypeBuilder<ProfilePhoto> builder)
    {
        builder.HasKey(photo => photo.Name);
        builder.HasOne<Member>()
            .WithOne(member => member.Photo)
            .HasForeignKey<ProfilePhoto>(photo => photo.MemberId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
