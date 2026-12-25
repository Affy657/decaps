namespace Decaps.Domain.Members;

public readonly record struct PushAddress
{
    public const int MaximumLength = 2048;

    private static readonly string[] Services =
    [
        "fcm.googleapis.com",
        ".push.services.mozilla.com",
        ".push.apple.com",
        ".notify.windows.com",
    ];

    private PushAddress(string value) => Value = value;

    public string Value { get; }

    public static bool TryCreate(string? candidate, out PushAddress address)
    {
        address = default;
        if (candidate is not { Length: <= MaximumLength }
            || !Uri.TryCreate(candidate, UriKind.Absolute, out var parsed)
            || parsed is not { IsDefaultPort: true, UserInfo.Length: 0 }
            || parsed.Scheme != Uri.UriSchemeHttps
            || !Array.Exists(Services, service => IsServedBy(parsed.Host, service)))
        {
            return false;
        }

        address = new PushAddress(candidate);
        return true;
    }

    public override string ToString() => nameof(PushAddress);

    private static bool IsServedBy(string host, string service) =>
        service[0] == '.' ? host.EndsWith(service, StringComparison.Ordinal) : host == service;
}
