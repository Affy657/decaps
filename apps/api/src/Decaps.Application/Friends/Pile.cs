using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record Pile(Username Username, BadgeColor BadgeColor, bool IsYou, IReadOnlyList<ColorCount> Colors)
{
    public int BeerCount => Colors.Sum(color => color.Beers);
}
