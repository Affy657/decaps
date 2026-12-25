using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

internal static class AverageRating
{
    public static decimal? Of(IEnumerable<Rating?> ratings)
    {
        var average = ratings.Average(rating => rating?.Stars);
        return average is null ? null : Math.Round(average.Value, 1, MidpointRounding.AwayFromZero);
    }
}
