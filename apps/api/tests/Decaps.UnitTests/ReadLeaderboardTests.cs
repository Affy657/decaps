using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class ReadLeaderboardTests
{
    [Fact]
    public async Task Ranks_by_beers_whatever_their_color_then_by_name()
    {
        var friends = new InMemoryFriendStore
        {
            Piles =
            [
                PileOf("manon", 2),
                PileOf("Lucas", 2),
                PileOf("Inès", 2, 1),
            ],
        };

        var ranked = await new ReadLeaderboard(friends)
            .ExecuteAsync(new MemberId(Guid.CreateVersion7()), TestContext.Current.CancellationToken);

        ranked.Select(pile => (pile.Username.Value, pile.BeerCount))
            .Should().Equal(("Inès", 3), ("Lucas", 2), ("manon", 2));
    }

    private static Pile PileOf(string name, int blondes, int browns = 0)
    {
        Username.TryCreate(name, out var username);
        return new Pile(
            username,
            BadgeColor.Amber,
            IsYou: false,
            [new ColorCount(BeerColor.Blonde, blondes), new ColorCount(BeerColor.Brown, browns)]);
    }
}
