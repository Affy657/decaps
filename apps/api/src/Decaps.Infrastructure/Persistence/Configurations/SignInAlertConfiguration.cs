using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class SignInAlertConfiguration : IEntityTypeConfiguration<SignInAlert>
{
    public void Configure(EntityTypeBuilder<SignInAlert> builder)
    {
        builder.HasOne<Member>().WithMany().HasForeignKey(alert => alert.MemberId).OnDelete(DeleteBehavior.SetNull);
    }
}
