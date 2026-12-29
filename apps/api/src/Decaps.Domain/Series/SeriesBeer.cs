using Decaps.Domain.Beers;

namespace Decaps.Domain.Series;

public sealed class SeriesBeer
{
    private SeriesBeer()
    {
    }

    public SeriesId SeriesId { get; private init; }

    public BeerId BeerId { get; private init; }

    public int Place { get; private set; }

    internal static SeriesBeer At(int place, BeerId beer, SeriesId series) =>
        new() { SeriesId = series, BeerId = beer, Place = place };

    internal void MoveTo(int place) => Place = place;
}
