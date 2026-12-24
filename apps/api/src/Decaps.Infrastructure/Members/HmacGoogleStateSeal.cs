using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class HmacGoogleStateSeal(KeyedHash hash) : IGoogleStateSeal
{
    private const char Separator = '.';

    public string Seal(GoogleState state)
    {
        var expiresAt = state.ExpiresAt.ToUnixTimeSeconds().ToString(CultureInfo.InvariantCulture);
        var content = $"{state.Screen.Value}{Separator}{expiresAt}";
        return $"{content}{Separator}{Sign(content)}";
    }

    public GoogleState? Open(string? sealedState)
    {
        var end = sealedState?.LastIndexOf(Separator) ?? -1;
        if (sealedState is null || end < 0 || !IsSigned(sealedState[..end], sealedState[(end + 1)..]))
        {
            return null;
        }

        var parts = sealedState.Split(Separator);
        return new GoogleState(
            ScreenHash.Restore(parts[0]),
            DateTimeOffset.FromUnixTimeSeconds(long.Parse(parts[1], CultureInfo.InvariantCulture)));
    }

    private bool IsSigned(string content, string signature) =>
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(signature),
            Encoding.UTF8.GetBytes(Sign(content)));

    private string Sign(string content) => hash.Of($"google:{content}");
}
