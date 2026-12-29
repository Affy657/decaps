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
        var beersToCheck = await review.ReadBeersToCheckAsync(cancellationToken);
        var similarCodes = await catalog.FindSimilarCodesAsync(
            [.. queue.Where(BringsACode).Select(toCheck => toCheck.Addition.Gtin)],
            cancellationToken);
        var lookAlikes = await catalog.FindLookAlikesAsync(
            [.. queue.Where(BringsABeer).Select(toCheck => toCheck.Beer)],
            beersToCheck,
            LookAlikeLimit,
            cancellationToken);
        return [.. queue.Select(Examine)];

        ExaminedAddition Examine(AdditionToCheck toCheck)
        {
            var similarCode = BringsACode(toCheck)
                ? similarCodes.FirstOrDefault(known => known.Code.Gtin.IsSimilarTo(toCheck.Addition.Gtin))
                : null;
            return new ExaminedAddition(
                toCheck,
                BringsABeer(toCheck) ? WithBeerOf(similarCode, lookAlikes[toCheck.Beer.Id]) : [],
                similarCode);
        }

        IReadOnlyList<Beer> WithBeerOf(CatalogMatch? similarCode, IEnumerable<Beer> found) =>
            similarCode?.Beer is { } beer && !beersToCheck.Contains(beer.Id)
                ? [.. found.Prepend(beer).DistinctBy(known => known.Id).Take(LookAlikeLimit)]
                : [.. found];
    }

    private static bool BringsACode(AdditionToCheck toCheck) => toCheck.Addition.Kind != AdditionKind.Photo;

    private static bool BringsABeer(AdditionToCheck toCheck) => toCheck.Addition.Kind == AdditionKind.NewBeer;
}
