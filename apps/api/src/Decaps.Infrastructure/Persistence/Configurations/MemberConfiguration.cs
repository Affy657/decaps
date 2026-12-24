using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class MemberConfiguration : IEntityTypeConfiguration<Member>
{
    public const string UsernameIndex = "ix_members_username_key";

    private const string UsernameKey = "UsernameKey";
    private const string WithoutAccentsNorCase =
        @"lower(regexp_replace(normalize(username, NFD), '[\u0300-\u036F]', '', 'g'))";

    public void Configure(EntityTypeBuilder<Member> builder)
    {
        builder.HasKey(member => member.Id);
        builder.Property<string>(UsernameKey).HasComputedColumnSql(WithoutAccentsNorCase, stored: true);
        builder.HasIndex(UsernameKey).IsUnique().HasDatabaseName(UsernameIndex);
        builder.HasIndex(member => member.EmailHash).IsUnique();
    }
}
