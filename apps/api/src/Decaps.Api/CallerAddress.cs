using System.Net;
using System.Net.Sockets;

namespace Decaps.Api;

internal static class CallerAddress
{
    private const string ForwardedFor = "X-Forwarded-For";
    private const int HomeNetworkBytes = 8;

    public static string? ReadVisitorAddress(this HttpRequest request) =>
        request.ReadForwardedAddresses() is [.., var visitor, _] && NetworkOf(visitor) is { } network
            ? network
            : request.ReadLastAddress();

    public static string? ReadLastAddress(this HttpRequest request) =>
        request.ReadForwardedAddresses() is [.., var last] ? NetworkOf(last) : null;

    private static string[] ReadForwardedAddresses(this HttpRequest request) =>
        request.Headers[ForwardedFor].ToString().Split(',', StringSplitOptions.TrimEntries);

    private static string? NetworkOf(string text)
    {
        if (!IPAddress.TryParse(text, out var address))
        {
            return null;
        }

        if (address.IsIPv4MappedToIPv6)
        {
            return address.MapToIPv4().ToString();
        }

        return address.AddressFamily == AddressFamily.InterNetworkV6
            ? Convert.ToHexString(address.GetAddressBytes().AsSpan(0, HomeNetworkBytes))
            : address.ToString();
    }
}
