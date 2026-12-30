using Decaps.Application.Beers;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

internal sealed class InMemoryClaims : ICorrections
{
    public Beer? Claimed { get; set; }

    public List<(MemberId Member, BeerId Beer, BeerCorrection Correction)> Suggested { get; } = [];

    public Task<Beer?> FindClaimedBeerAsync(MemberId member, Gtin code, CancellationToken cancellationToken) =>
        Task.FromResult(Claimed);

    public Task<CatalogChange> ClaimAsync(
        MemberId member,
        Gtin code,
        RightBeer right,
        CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task<CatalogChange> CorrectFormatAsync(
        MemberId member,
        Gtin code,
        BeerFormat right,
        CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task<CatalogChange> SuggestAsync(
        MemberId member,
        BeerId beer,
        BeerCorrections corrections,
        CancellationToken cancellationToken)
    {
        Suggested.AddRange(corrections.All.Select(correction => (member, beer, correction)));
        return Task.FromResult(CatalogChange.Done);
    }
}
