using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class CollectedBeerConfiguration : IEntityTypeConfiguration<CollectedBeer>
{
    public const string Version = "Version";

    public void Configure(EntityTypeBuilder<CollectedBeer> builder)
    {
        builder.ToTable("collection_beers");
        builder.HasKey(collected => new { collected.MemberId, collected.BeerId });
        builder.HasOne<Member>().WithMany().HasForeignKey(collected => collected.MemberId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Beer>().WithMany().HasForeignKey(collected => collected.BeerId).OnDelete(DeleteBehavior.Restrict);
        builder.Property<int>(Version).IsConcurrencyToken();
        builder.OwnsMany(collected => collected.Formats, ConfigureFormats);
    }

    private static void ConfigureFormats(OwnedNavigationBuilder<CollectedBeer, CollectedFormat> formats)
    {
        const string Member = nameof(CollectedBeer.MemberId);
        const string Beer = nameof(CollectedBeer.BeerId);

        formats.ToTable("collection_formats");
        formats.WithOwner().HasForeignKey(Member, Beer);
        formats.HasKey(Member, Beer, nameof(CollectedFormat.Format));
        formats.HasOne<BeerCode>().WithMany().HasForeignKey(format => format.Code).OnDelete(DeleteBehavior.Restrict);
    }
}
