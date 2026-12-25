using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal sealed class DeviceConfiguration : IEntityTypeConfiguration<Device>
{
    public void Configure(EntityTypeBuilder<Device> builder)
    {
        builder.HasKey(device => device.SessionHash);
        builder.Property(device => device.SessionHash).HasMaxLength(Session.TokenHashLength);
        builder.Property(device => device.PublicKey).HasMaxLength(Device.PublicKeyLength);
        builder.Property(device => device.Secret).HasMaxLength(Device.SecretLength);
        builder.HasIndex(device => device.Address).IsUnique();
        builder.HasOne<Session>().WithOne().HasForeignKey<Device>(device => device.SessionHash).OnDelete(DeleteBehavior.Cascade);
    }
}
