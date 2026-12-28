namespace Decaps.Domain.Assistants;

public readonly record struct FactSource
{
    public const int MaximumLength = 500;

    private static readonly string[] RefusedSites =
    [
        "openfoodfacts.org",
        "openbeautyfacts.org",
        "openproductsfacts.org",
        "openpetfoodfacts.org",
        "foodfactor.net",
        "buycott.com",
        "reprice-app.fr",
        "digit-eyes.com",
    ];

    private FactSource(string address) => Address = address;

    public string Address { get; }

    public static bool TryCreate(string? candidate, out FactSource source)
    {
        source = default;
        if (!Uri.TryCreate(candidate, UriKind.Absolute, out var address)
            || address.AbsoluteUri.Length > MaximumLength
            || !CanBeOpened(address)
            || RefusedSites.Any(site => IsOn(address, site)))
        {
            return false;
        }

        source = new FactSource(address.AbsoluteUri);
        return true;
    }

    private static bool CanBeOpened(Uri address) =>
        (address.Scheme == Uri.UriSchemeHttps || address.Scheme == Uri.UriSchemeHttp) && address.UserInfo.Length == 0;

    private static bool IsOn(Uri address, string site) =>
        address.IdnHost == site || address.IdnHost.EndsWith($".{site}", StringComparison.Ordinal);
}
