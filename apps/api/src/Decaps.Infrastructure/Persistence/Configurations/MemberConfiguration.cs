using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class MemberConfiguration : IEntityTypeConfiguration<Member>
{
    public const string UsernameIndex = "ix_members_username_key";
    public const string UsernameKey = "UsernameKey";

    public void Configure(EntityTypeBuilder<Member> builder)
    {
        builder.HasKey(member => member.Id);
        builder.Property<string>(UsernameKey).HasComputedColumnSql(WithoutAccentsNorCase.Of("username"), stored: true);
        builder.HasIndex(UsernameKey).IsUnique().HasDatabaseName(UsernameIndex);
        builder.Property(member => member.AdditionsBlockedAt);
        builder.Property(member => member.IsInWorldLeaderboard).HasDefaultValue(true);
        builder.Navigation(member => member.Photo).AutoInclude();
        builder.HasIndex(member => member.EmailHash).IsUnique();
    }
}
