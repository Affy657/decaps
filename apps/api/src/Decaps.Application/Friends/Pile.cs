using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record Pile(
    Username Username,
    BadgeColor BadgeColor,
    PhotoName? Photo,
    bool IsYou,
    IReadOnlyList<ColorCount> Colors)
{
    public int BeerCount => Colors.Sum(color => color.Beers);
}
