using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class SentBeerConfiguration : IEntityTypeConfiguration<SentBeer>
{
    public void Configure(EntityTypeBuilder<SentBeer> builder)
    {
        builder.HasKey(sent => new { sent.SenderId, sent.RecipientId, sent.BeerId });
        builder.HasIndex(sent => new { sent.RecipientId, sent.BeerId });
        builder.HasOne<Member>().WithMany().HasForeignKey(sent => sent.SenderId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Member>().WithMany().HasForeignKey(sent => sent.RecipientId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Beer>().WithMany().HasForeignKey(sent => sent.BeerId).OnDelete(DeleteBehavior.Cascade);
    }
}
