using System.Globalization;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class HmacGoogleStateSeal(KeyedHash hash) : IGoogleStateSeal
{
    private readonly SignedText _signed = new(hash, "google");

    public string Seal(GoogleState state) =>
        _signed.Sign(state.Screen.Value, state.ExpiresAt.ToUnixTimeSeconds().ToString(CultureInfo.InvariantCulture));

    public GoogleState? Open(string? sealedState) =>
        sealedState is not null && _signed.Read(sealedState) is [var screen, var expiresAt]
            ? new GoogleState(
                ScreenHash.Restore(screen),
                DateTimeOffset.FromUnixTimeSeconds(long.Parse(expiresAt, CultureInfo.InvariantCulture)))
            : null;
}
