using System.Buffers.Text;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal static class SampleDevices
{
    public const string Address = "https://web.push.apple.com/device";

    public static readonly string PublicKey = Base64Url.EncodeToString([4, .. new byte[64]]);

    public static readonly string Secret = Base64Url.EncodeToString(new byte[16]);

    public static Device At(string address) =>
        Device.TryRegister(SessionToken.Generate(), address, PublicKey, Secret, out var device)
            ? device
            : throw new ArgumentException("No device answers there.", nameof(address));
}
