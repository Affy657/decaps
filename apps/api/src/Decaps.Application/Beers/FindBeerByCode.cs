using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed class FindBeerByCode(IBeerCatalog catalog)
{
    public async Task<ScannedBeer?> ExecuteAsync(Gtin gtin, CancellationToken cancellationToken)
    {
        var match = await catalog.FindByCodeAsync(gtin, cancellationToken);
        return match is { Code: { IsPack: false } code, Beer: { } beer }
            ? new ScannedBeer(beer, code.Format, code.VolumeCentiliters)
            : null;
    }
}
