using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface ISentBeerStore
{
    Task<BeerToSend?> ReadBeerToSendAsync(MemberId sender, BeerId beer, CancellationToken cancellationToken);

    Task<IReadOnlyList<SentBeer>?> AddUnlessTooManyAsync(
        MemberId sender,
        IReadOnlyList<SentBeer> sent,
        SendingLimit limit,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberId>> TasteAsync(
        MemberId recipient,
        BeerId beer,
        DateTimeOffset at,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<SentBy>> ReadSendersAsync(MemberId recipient, BeerId beer, CancellationToken cancellationToken);

    Task<SentBeers> ReadAsync(MemberId member, DateTimeOffset since, CancellationToken cancellationToken);
}
