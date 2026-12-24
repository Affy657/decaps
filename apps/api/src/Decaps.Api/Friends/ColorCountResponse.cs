using Decaps.Application.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.Friends;

public sealed record ColorCountResponse(BeerColor? Color, int BeerCount)
{
    public static ColorCountResponse From(ColorCount color) => new(color.Color, color.Beers);
}
