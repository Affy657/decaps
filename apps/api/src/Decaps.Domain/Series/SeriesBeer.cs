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

    public DateTimeOffset JoinedAt { get; private set; }

    internal static SeriesBeer At(int place, BeerId beer, SeriesId series, DateTimeOffset joinedAt) =>
        new() { SeriesId = series, BeerId = beer, Place = place, JoinedAt = joinedAt };

    internal void MoveTo(int place) => Place = place;

    internal void CountFrom(DateTimeOffset joinedAt) => JoinedAt = joinedAt < JoinedAt ? joinedAt : JoinedAt;
}
