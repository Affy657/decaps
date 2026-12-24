using System.Net.NetworkInformation;

namespace Decaps.AppHost;

public static class FixedPorts
{
    public static string? FindProblem(IReadOnlyDictionary<string, int> ports)
    {
        var listening = IPGlobalProperties.GetIPGlobalProperties()
            .GetActiveTcpListeners()
            .Select(listener => listener.Port)
            .ToHashSet();
        var taken = ports
            .Where(part => listening.Contains(part.Value))
            .Select(part => $"{part.Value} ({part.Key})")
            .ToList();

        return taken.Count == 0
            ? null
            : $"Already in use: port {string.Join(", ", taken)}. Stop the program that holds it, or run pnpm dev --isolated.";
    }
}
