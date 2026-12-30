using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfDeviceStore(DecapsDbContext context) : IDeviceStore
{
    public async Task KeepAsync(Device device, CancellationToken cancellationToken)
    {
        await context.Devices
            .Where(known => known.SessionHash == device.SessionHash || known.Address == device.Address)
            .ExecuteDeleteAsync(cancellationToken);
        context.Devices.Add(device);
        await context.TrySaveChangesAsync(cancellationToken);
    }

    public Task RemoveAsync(SessionToken session, CancellationToken cancellationToken)
    {
        var hash = session.Hash();
        return context.Devices.Where(device => device.SessionHash == hash).ExecuteDeleteAsync(cancellationToken);
    }

    public Task ForgetAsync(IReadOnlyCollection<PushAddress> addresses, CancellationToken cancellationToken) =>
        context.Devices.Where(device => addresses.Contains(device.Address)).ExecuteDeleteAsync(cancellationToken);

    public async Task<IReadOnlyList<ReachedDevice>> ReadAsync(
        MemberId member,
        DateTimeOffset now,
        CancellationToken cancellationToken) =>
        await context.Devices.AsNoTracking()
            .Join(
                context.Sessions.Where(session => session.MemberId == member && session.ExpiresAt > now),
                device => device.SessionHash,
                session => session.TokenHash,
                (device, session) => new ReachedDevice(device, session.System))
            .Where(_ => context.ShownMembers().Any(reached => reached.Id == member))
            .ToListAsync(cancellationToken);
}
