using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public interface ICorrections
{
    Task<Beer?> FindClaimedBeerAsync(MemberId member, Gtin code, CancellationToken cancellationToken);

    Task<CatalogChange> ClaimAsync(MemberId member, Gtin code, RightBeer right, CancellationToken cancellationToken);

    Task<CatalogChange> CorrectFormatAsync(
        MemberId member,
        Gtin code,
        BeerFormat right,
        CancellationToken cancellationToken);

    Task<CatalogChange> SuggestAsync(
        MemberId member,
        BeerId beer,
        BeerCorrections corrections,
        CancellationToken cancellationToken);
}
