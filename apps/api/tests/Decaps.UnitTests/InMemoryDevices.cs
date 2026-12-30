using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.UnitTests;

internal sealed record Pushed(string Address, Notification Notification, MemberLanguage Language);

internal sealed class InMemoryDevices : IDeviceStore, IPushSender
{
    private readonly List<(MemberId Member, Device Device)> _devices = [];

    public List<Pushed> Pushed { get; } = [];

    public HashSet<string> Gone { get; } = new(StringComparer.Ordinal);

    public IEnumerable<string> Addresses => _devices.Select(known => known.Device.Address.Value);

    public void Add(Member member, string address) => _devices.Add((member.Id, SampleDevices.At(address)));

    public Task KeepAsync(Device device, CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task RemoveAsync(SessionToken session, CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task<IReadOnlyList<Device>> ReadAsync(MemberId member, DateTimeOffset now, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<Device>>(
            [.. _devices.Where(known => known.Member == member).Select(known => known.Device)]);

    public Task ForgetAsync(IReadOnlyCollection<PushAddress> addresses, CancellationToken cancellationToken) =>
        Task.FromResult(_devices.RemoveAll(known => addresses.Contains(known.Device.Address)));

    public Task<PushOutcome> SendAsync(
        Device device,
        Notification notification,
        MemberLanguage language,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        Pushed.Add(new Pushed(device.Address.Value, notification, language));
        return Task.FromResult(Gone.Contains(device.Address.Value) ? PushOutcome.DeviceGone : PushOutcome.Sent);
    }
}
