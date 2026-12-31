using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class ReadLeaderboardTests
{
    [Fact]
    public async Task Ranks_by_beers_whatever_their_color_and_keeps_the_names_in_order()
    {
        var friends = new InMemoryFriendLeaderboard
        {
            Piles =
            [
                PileOf("Lucas", 2),
                PileOf("Manon", 2),
                PileOf("Zoé", 2, 1),
            ],
        };

        var ranked = await new ReadLeaderboard(friends)
            .ExecuteAsync(new MemberId(Guid.CreateVersion7()), TestContext.Current.CancellationToken);

        ranked.Select(pile => (pile.Member.Username.Value, pile.Scores.Beers))
            .Should().Equal(("Zoé", 3), ("Lucas", 2), ("Manon", 2));
    }

    private static Pile PileOf(string name, int blondes, int browns = 0)
    {
        Username.TryCreate(name, out var username);
        return new Pile(
            new ShownMember(username, BadgeColor.Amber, Tier: null, Photo: null),
            IsYou: false,
            [new ColorCount(BeerColor.Blonde, blondes), new ColorCount(BeerColor.Brown, browns)],
            new Scores(blondes + browns, 0, 0, 0, 0, 0, 0, 0));
    }
}
