using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Breweries;

public interface IBreweries
{
    Task<BreweryPage?> ReadAsync(MemberId reader, BreweryId brewery, CancellationToken cancellationToken);

    Task<IReadOnlyList<BreweryPage>> ReadBrewingAsync(MemberId reader, CancellationToken cancellationToken);

    Task<IReadOnlyList<Brewery>> ReadAllByNameAsync(CancellationToken cancellationToken);

    Task<BreweryChange> SaveAsync(Brewery brewery, CancellationToken cancellationToken);

    Task<Brewery?> FindAsync(BreweryId brewery, CancellationToken cancellationToken);

    Task ShowLogoAsync(BreweryId brewery, PhotoName? logo, CancellationToken cancellationToken);

    Task<CatalogChange> InformAsync(BeerInfo info, CancellationToken cancellationToken);
}
