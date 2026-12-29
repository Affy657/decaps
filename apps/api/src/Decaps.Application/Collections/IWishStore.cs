using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public interface IWishStore
{
    Task<bool> KeepAsync(Wish wish, CancellationToken cancellationToken);

    Task ForgetAsync(MemberId member, BeerId beer, CancellationToken cancellationToken);

    Task<IReadOnlyList<ShownBeer>> ReadAsync(MemberId member, CancellationToken cancellationToken);
}
