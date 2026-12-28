namespace Decaps.Application.CatalogGaps;

public interface ICatalogGaps
{
    Task<IReadOnlyList<BeerToComplete>> ReadBeersAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<BreweryToComplete>> ReadBreweriesAsync(CancellationToken cancellationToken);
}
