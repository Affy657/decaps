using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record ColorCount(BeerColor? Color, int Beers)
{
    public static IReadOnlyList<ColorCount> InOrder(IEnumerable<ColorCount> colors) =>
        [.. colors.OrderBy(count => count.Color is null).ThenBy(count => count.Color)];
}
