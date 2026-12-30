using System.Diagnostics.CodeAnalysis;
using Decaps.Domain.Photos;

namespace Decaps.Domain.Breweries;

public sealed record BreweryLogo
{
    public const int Side = 400;

    private BreweryLogo(Photo picture) => Picture = picture;

    public Photo Picture { get; }

    public static bool TryCreate(Photo picture, [NotNullWhen(true)] out BreweryLogo? logo)
    {
        logo = picture is { Width: Side, Height: Side } && picture.WithoutMetadata() is { } clean
            ? new BreweryLogo(clean)
            : null;
        return logo is not null;
    }
}
