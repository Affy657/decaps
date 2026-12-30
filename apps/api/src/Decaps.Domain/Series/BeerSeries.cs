using Decaps.Domain.Beers;

namespace Decaps.Domain.Series;

public sealed class BeerSeries
{
    public const int FewestBeers = 2;
    public const int MostBeers = 24;

    private readonly List<SeriesBeer> _beers = [];

    private BeerSeries()
    {
    }

    public SeriesId Id { get; private init; }

    public SeriesCategory Category { get; private set; }

    public SeriesTitle Title { get; private set; } = null!;

    public Story? Story { get; private set; }

    public IReadOnlyCollection<SeriesBeer> Beers => _beers;

    public static BeerSeries? Compose(
        SeriesId id,
        SeriesCategory category,
        SeriesTitle title,
        Story? story,
        IReadOnlyList<BeerId> beers,
        DateTimeOffset at)
    {
        if (beers.Count is < FewestBeers or > MostBeers || beers.Distinct().Count() != beers.Count)
        {
            return null;
        }

        var series = new BeerSeries { Id = id, Category = category, Title = title, Story = story };
        series._beers.AddRange(beers.Select((beer, place) => SeriesBeer.At(place, beer, id, at)));
        return series;
    }

    public void Become(BeerSeries next)
    {
        Category = next.Category;
        Title = next.Title;
        Story = next.Story;
        _beers.RemoveAll(beer => !next.Holds(beer.BeerId));
        foreach (var beer in next._beers)
        {
            Put(beer.BeerId, beer.Place, beer.JoinedAt);
        }
    }

    public void MoveTo(SeriesCategory category) => Category = category;

    public void Replace(BeerId duplicate, BeerId kept)
    {
        if (_beers.Find(beer => beer.BeerId == duplicate) is not { } replaced)
        {
            return;
        }

        _beers.Remove(replaced);
        if (_beers.Find(beer => beer.BeerId == kept) is { } held)
        {
            held.CountFrom(replaced.JoinedAt);
        }
        else
        {
            Put(kept, replaced.Place, replaced.JoinedAt);
        }
    }

    private bool Holds(BeerId beer) => _beers.Exists(held => held.BeerId == beer);

    private void Put(BeerId beer, int place, DateTimeOffset joinedAt)
    {
        if (_beers.Find(held => held.BeerId == beer) is { } held)
        {
            held.MoveTo(place);
        }
        else
        {
            _beers.Add(SeriesBeer.At(place, beer, Id, joinedAt));
        }
    }
}
