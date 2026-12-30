using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record BeerAmongFriends(
    Beer Beer,
    IReadOnlyList<FriendWithBeer> Friends,
    BeerTotals Totals,
    bool IsChecked,
    bool IsToFind,
    bool IsHidden,
    TasteProfile? TasteProfile,
    DescribedInfo? Info,
    IReadOnlyList<Username> Cheers,
    bool IsWished,
    IReadOnlyList<Username> CompletedBy)
{
    public SeenBeer SeenBeer => SeenBeer.Of(Beer, IsHidden);

    public BeerTraits SeenTraits =>
        IsToFind ? new BeerTraits(Color: null, Style: null, Beer.Brand) : BeerTraits.Of(Beer);

    public BeerFacts SeenFacts
    {
        get
        {
            var facts = BeerFacts.Of(Beer, IsToFind);
            return IsHidden ? facts with { Style = null, AlcoholByVolume = null } : facts;
        }
    }

    public DescribedInfo? SeenInfo => (IsHidden, IsToFind) switch
    {
        (true, _) => null,
        (_, true) => Info is null ? null : Info with { Story = null },
        _ => Info,
    };

    public IReadOnlyList<Username> SeenCompletedBy => IsHidden ? [] : CompletedBy;
}
