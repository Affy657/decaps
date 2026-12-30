using Decaps.Application.Beers;
using Decaps.Application.Photos;
using Decaps.Domain.Breweries;
using Decaps.Domain.Photos;

namespace Decaps.Application.Breweries;

public sealed class BreweryLogos(IBreweries breweries, IPhotoStore photos)
{
    public async Task<Photo?> ReadAsync(BreweryId brewery, string typedName, CancellationToken cancellationToken) =>
        PhotoName.TryCreate(typedName, out var name)
        && (await breweries.FindAsync(brewery, cancellationToken))?.Logo == name
            ? await photos.ReadAsync(name.OfLogo(), cancellationToken)
            : null;

    public async Task<CatalogChange> RemoveAsync(BreweryId brewery, CancellationToken cancellationToken)
    {
        if (await breweries.FindAsync(brewery, cancellationToken) is not { } known)
        {
            return CatalogChange.NotFound;
        }

        if (known.Logo is { } logo)
        {
            await photos.EraseAsync(logo.OfLogo(), cancellationToken);
            await breweries.ShowLogoAsync(brewery, logo: null, cancellationToken);
        }

        return CatalogChange.Done;
    }
}
