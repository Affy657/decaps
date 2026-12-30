using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public sealed record ReachedDevice(Device Device, DeviceSystem? System)
{
    public bool ShowsCount => System is not (null or DeviceSystem.MacOrIpad);
}
