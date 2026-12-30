using Decaps.Domain.Breweries;

namespace Decaps.Api.Breweries;

internal static class LogoAddress
{
    public static string? Of(Brewery brewery) => brewery.Logo is { } logo
        ? $"{ApiAddress.Base}/breweries/{brewery.Id.Value}/logos/{logo.Value}"
        : null;
}
