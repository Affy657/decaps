namespace Decaps.Domain.Beers;

public readonly record struct Intensity
{
    private const int Minimum = 1;
    private const int Maximum = 5;

    private Intensity(int level) => Level = level;

    public int Level { get; }

    public static bool TryCreate(int level, out Intensity intensity)
    {
        intensity = default;
        if (level is < Minimum or > Maximum)
        {
            return false;
        }

        intensity = new Intensity(level);
        return true;
    }
}
