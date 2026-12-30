using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.UnitTests;

internal sealed record Pushed(string Address, Notification Notification, MemberLanguage Language, int? NewCount = 1);

internal sealed class InMemoryDevices : IDeviceStore, IPushSender
{
    private readonly List<(MemberId Member, ReachedDevice Reached)> _devices = [];

    public List<Pushed> Pushed { get; } = [];

    public HashSet<string> Gone { get; } = new(StringComparer.Ordinal);

    public IEnumerable<string> Addresses => _devices.Select(known => known.Reached.Device.Address.Value);

    public void Add(Member member, string address, DeviceSystem? system = DeviceSystem.Iphone) =>
        _devices.Add((member.Id, new ReachedDevice(SampleDevices.At(address), system)));

    public Task KeepAsync(Device device, CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task RemoveAsync(SessionToken session, CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task<IReadOnlyList<ReachedDevice>> ReadAsync(
        MemberId member,
        DateTimeOffset now,
        CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<ReachedDevice>>(
            [.. _devices.Where(known => known.Member == member).Select(known => known.Reached)]);

    public Task ForgetAsync(IReadOnlyCollection<PushAddress> addresses, CancellationToken cancellationToken) =>
        Task.FromResult(_devices.RemoveAll(known => addresses.Contains(known.Reached.Device.Address)));

    public Task<PushOutcome> SendAsync(
        Device device,
        Notification notification,
        MemberLanguage language,
        int? newCount,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        Pushed.Add(new Pushed(device.Address.Value, notification, language, newCount));
        return Task.FromResult(Gone.Contains(device.Address.Value) ? PushOutcome.DeviceGone : PushOutcome.Sent);
    }
}
