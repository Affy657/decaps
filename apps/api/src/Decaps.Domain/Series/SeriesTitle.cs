namespace Decaps.Domain.Series;

public sealed record SeriesTitle
{
    private SeriesTitle()
    {
    }

    public required SeriesName French { get; init; }

    public required SeriesName English { get; init; }

    public static SeriesTitle? Name(string? french, string? english) =>
        SeriesName.TryCreate(french, out var inFrench) && SeriesName.TryCreate(english, out var inEnglish)
            ? new SeriesTitle { French = inFrench, English = inEnglish }
            : null;
}
