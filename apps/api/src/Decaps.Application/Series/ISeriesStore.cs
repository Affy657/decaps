using Decaps.Domain.Series;

namespace Decaps.Application.Series;

public interface ISeriesStore
{
    Task<IReadOnlyList<ShownSeries>> ReadCheckedAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<WrittenSeries>> ReadAllAsync(CancellationToken cancellationToken);

    Task<SeriesChange> AddAsync(BeerSeries series, CancellationToken cancellationToken);

    Task<SeriesChange> ReplaceAsync(BeerSeries series, CancellationToken cancellationToken);

    Task<SeriesChange> MoveAsync(
        IReadOnlySet<SeriesId> series,
        SeriesCategory category,
        CancellationToken cancellationToken);

    Task<bool> DeleteAsync(SeriesId series, CancellationToken cancellationToken);
}
