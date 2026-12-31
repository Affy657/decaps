using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryFriendBeers : IFriendBeers
{
    public IReadOnlyList<BeerAmongFriends> Beers { get; set; } = [];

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
