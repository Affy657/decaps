using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Beers;

public interface IBeerCatalog
{
    Task<CatalogMatch?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken);

    Task<IReadOnlyList<CatalogMatch>> FindSimilarCodesAsync(
        IReadOnlyCollection<Gtin> codes,
        CancellationToken cancellationToken);

    Task FillFormatAsync(Gtin gtin, BeerFormat format, MemberId pickedBy, CancellationToken cancellationToken);

    Task<Beer?> FindAsync(BeerId beer, CancellationToken cancellationToken);

    Task<bool> IsToFindAsync(BeerId beer, CancellationToken cancellationToken);

    Task<IReadOnlySet<BeerId>> ReadToFindAsync(
        IReadOnlyCollection<BeerId> among,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<Beer>> ReadAllAsync(CancellationToken cancellationToken);

    Task<IReadOnlySet<BeerId>> ReadHiddenFromAsync(MemberId reader, CancellationToken cancellationToken);

    Task<IReadOnlyList<MatchedBeer>> SearchAsync(
        string words,
        IReadOnlyCollection<BeerId> except,
        int limit,
        CancellationToken cancellationToken);

    Task<ILookup<BeerId, Beer>> FindLookAlikesAsync(
        IReadOnlyList<Beer> beers,
        IReadOnlyCollection<BeerId> except,
        int limit,
        CancellationToken cancellationToken);
}
