namespace Decaps.Domain.Beers;

public readonly record struct Rating
{
    private const decimal Step = 0.5m;
    private const decimal Maximum = 5m;

    private Rating(decimal stars) => Stars = stars;

    public decimal Stars { get; }

    public static bool TryCreate(decimal stars, out Rating rating)
    {
        rating = default;
        if (stars is < Step or > Maximum || stars % Step != 0)
        {
            return false;
        }

        rating = new Rating(stars);
        return true;
    }
}
