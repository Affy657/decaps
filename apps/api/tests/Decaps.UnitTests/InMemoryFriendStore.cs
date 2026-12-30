using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryFriendStore : IFriendStore
{
    public IReadOnlyList<Member> Members { get; init; } = [];

    public IReadOnlyList<Pile> Piles { get; init; } = [];

    public IReadOnlyList<BeerAmongFriends> Beers { get; set; } = [];

    public List<Follow> Follows { get; } = [];

    public Task<MemberId?> FindAsync(MemberId reader, Username username, CancellationToken cancellationToken) =>
        Task.FromResult(Members.Where(member => member.Username == username)
            .Select(member => (MemberId?)member.Id)
            .SingleOrDefault());

    public Task<bool> TryAddAsync(Follow follow, CancellationToken cancellationToken)
    {
        var isNew = !Follows.Exists(known => known.FollowerId == follow.FollowerId && known.FollowedId == follow.FollowedId);
        if (isNew)
        {
            Follows.Add(follow);
        }

        return Task.FromResult(isNew);
    }

    public Task<PublicProfile?> ReadPublicProfileAsync(Username username, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<Pile>> ReadPilesByNameAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(Piles);

    public Task RemoveAsync(MemberId follower, MemberId followed, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<MemberSummary>> SearchAsync(
        MemberId reader,
        Username beginning,
        CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task<IReadOnlyList<MemberSummary>> ReadFollowingAsync(MemberId member, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<MemberSummary>> ReadFollowersAsync(MemberId member, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<MemberSummary>> ReadBlockedAsync(MemberId member, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<MemberProfile?> ReadProfileAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task<IReadOnlyList<MemberExtra>?> ReadExtrasAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task<BeerAmongFriends?> ReadBeerAsync(
        MemberId member,
        BeerId beer,
        CancellationToken cancellationToken) =>
        Task.FromResult(Beers.SingleOrDefault(known => known.Beer.Id == beer));

    public Task<PublicBeer?> ReadPublicBeerAsync(BeerId beer, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<FriendBeer>> ReadLatestBeersAsync(MemberId member, CancellationToken cancellationToken) =>
        throw new NotSupportedException();
}
