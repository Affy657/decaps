using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface IFriendBeers
{
    Task<BeerAmongFriends?> ReadBeerAsync(MemberId member, BeerId beer, CancellationToken cancellationToken);

    Task<PublicBeer?> ReadPublicBeerAsync(BeerId beer, CancellationToken cancellationToken);

    Task<IReadOnlyList<FriendBeer>> ReadLatestBeersAsync(MemberId member, CancellationToken cancellationToken);
}
