using Decaps.Application.Breweries;
using Decaps.Application.Photos;
using Decaps.Domain.Breweries;
using Decaps.Domain.Photos;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

internal sealed class BatchLogos(DecapsDbContext context, IBreweries breweries, IPhotoStore photos)
{
    private readonly List<(BreweryId Brewery, PhotoName Logo)> _saved = [];

    private readonly HashSet<PhotoName> _replaced = [];

    public async Task SaveAsync(
        List<(BreweryId Brewery, BreweryLogo Logo)> logos,
        CancellationToken cancellationToken)
    {
        foreach (var (brewery, logo) in logos)
        {
            var name = PhotoName.Generate();
            _saved.Add((brewery, name));
            await photos.SaveAsync(name.OfLogo(), logo.Picture, cancellationToken);
        }
    }

    public async Task<BreweryId?> ShowAsync(CancellationToken cancellationToken)
    {
        foreach (var (brewery, logo) in _saved)
        {
            if (await breweries.FindAsync(brewery, cancellationToken) is not { } known)
            {
                return brewery;
            }

            _replaced.UnionWith(known.Logo is { } replaced ? [replaced] : []);
            await breweries.ShowLogoAsync(brewery, logo, cancellationToken);
        }

        return null;
    }

    public async Task<IReadOnlyList<PhotoName>> EraseUnshownAsync()
    {
        var candidates = _saved.Select(saved => (PhotoName?)saved.Logo).Concat(_replaced.Select(logo => (PhotoName?)logo)).ToList();
        var shown = await context.Breweries
            .Where(brewery => candidates.Contains(brewery.Logo))
            .Select(brewery => brewery.Logo)
            .ToListAsync();
        var left = new List<PhotoName>();
        foreach (var logo in candidates.Except(shown).OfType<PhotoName>())
        {
            left.AddRange(await IsErasedAsync(logo.OfLogo()) ? [] : [logo.OfLogo()]);
        }

        return left;
    }

    private async Task<bool> IsErasedAsync(PhotoName logo)
    {
        try
        {
            await photos.EraseAsync(logo, CancellationToken.None);
            return true;
        }
        catch (HttpRequestException)
        {
            return false;
        }
    }
}
