using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface IFriendStore
{
    Task<MemberId?> FindAsync(MemberId reader, Username username, CancellationToken cancellationToken);

    Task<bool> TryAddAsync(Follow follow, CancellationToken cancellationToken);

    Task RemoveAsync(MemberId follower, MemberId followed, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberSummary>> SearchAsync(
        MemberId reader,
        Username beginning,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberSummary>> ReadFollowingAsync(MemberId member, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberSummary>> ReadFollowersAsync(MemberId member, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberSummary>> ReadBlockedAsync(MemberId member, CancellationToken cancellationToken);

    Task<MemberProfile?> ReadProfileAsync(MemberId reader, Username username, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberExtra>?> ReadExtrasAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken);

    Task<PublicProfile?> ReadPublicProfileAsync(Username username, CancellationToken cancellationToken);

    Task<IReadOnlyList<Pile>> ReadPilesByNameAsync(MemberId member, CancellationToken cancellationToken);

    Task<BeerAmongFriends?> ReadBeerAsync(MemberId member, BeerId beer, CancellationToken cancellationToken);

    Task<PublicBeer?> ReadPublicBeerAsync(BeerId beer, CancellationToken cancellationToken);

    Task<IReadOnlyList<FriendBeer>> ReadLatestBeersAsync(MemberId member, CancellationToken cancellationToken);
}
