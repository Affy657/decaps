using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;

namespace Decaps.Application.Additions;

public sealed class ExamineAdditions(IAdditionReview review, IBeerCatalog catalog)
{
    private const int LookAlikeLimit = 3;

    public async Task<IReadOnlyList<ExaminedAddition>> ExecuteAsync(int limit, CancellationToken cancellationToken)
    {
        var queue = await review.ReadQueueAsync(limit, cancellationToken);
        var similarCodes = await catalog.FindSimilarCodesAsync(
            [.. queue.Select(toCheck => toCheck.Addition.Gtin).Distinct()],
            cancellationToken);
        var beersToCheck = queue
            .Where(toCheck => toCheck.Addition.Kind == AdditionKind.NewBeer)
            .Select(toCheck => toCheck.Beer.Id)
            .ToHashSet();
        var examined = new List<ExaminedAddition>(queue.Count);
        foreach (var toCheck in queue)
        {
            var similarCode = similarCodes.FirstOrDefault(known => known.Code.Gtin.IsSimilarTo(toCheck.Addition.Gtin));
            examined.Add(new ExaminedAddition(
                toCheck,
                toCheck.Addition.Kind == AdditionKind.NewBeer
                    ? await FindLookAlikesAsync(toCheck.Beer, similarCode?.Beer, beersToCheck, cancellationToken)
                    : [],
                similarCode));
        }

        return examined;
    }

    private async Task<IReadOnlyList<Beer>> FindLookAlikesAsync(
        Beer newBeer,
        Beer? withSimilarCode,
        HashSet<BeerId> beersToCheck,
        CancellationToken cancellationToken)
    {
        var found = await catalog.SearchAsync(
            newBeer.Name,
            LookAlikeLimit + beersToCheck.Count,
            cancellationToken);
        IEnumerable<Beer> first = withSimilarCode is null ? [] : [withSimilarCode];
        return
        [
            .. first
                .Concat(found)
                .DistinctBy(beer => beer.Id)
                .Where(beer => !beersToCheck.Contains(beer.Id))
                .Take(LookAlikeLimit),
        ];
    }
}
