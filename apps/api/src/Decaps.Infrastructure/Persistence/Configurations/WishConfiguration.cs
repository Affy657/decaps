using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class WishConfiguration : IEntityTypeConfiguration<Wish>
{
    public void Configure(EntityTypeBuilder<Wish> builder)
    {
        builder.HasKey(wish => new { wish.MemberId, wish.BeerId });
        builder.HasOne<Member>().WithMany().HasForeignKey(wish => wish.MemberId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Beer>().WithMany().HasForeignKey(wish => wish.BeerId).OnDelete(DeleteBehavior.Cascade);
    }
}
