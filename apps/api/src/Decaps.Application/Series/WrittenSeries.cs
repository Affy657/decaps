using Decaps.Domain.Beers;

namespace Decaps.Application.Series;

public sealed record WrittenSeries(ShownSeries Shown, IReadOnlySet<BeerId> CheckedBeers);
