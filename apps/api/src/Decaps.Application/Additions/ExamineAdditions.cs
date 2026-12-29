using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;

namespace Decaps.Application.Additions;

public sealed class ExamineAdditions(IAdditionReview review, IBeerCatalog catalog)
{
    private const int LookAlikeLimit = 3;
    private const int SortedLimit = 50;

    public async Task<IReadOnlyList<ExaminedAddition>> ExecuteAsync(int limit, CancellationToken cancellationToken)
    {
        var beersToCheck = await review.ReadBeersToCheckAsync(cancellationToken);
        var queue = await review.ReadQueueAsync(limit, cancellationToken);
        var similarCodes = await catalog.FindSimilarCodesAsync(
            [.. queue.Where(BringsACode).Select(toCheck => toCheck.Addition.Gtin)],
            cancellationToken);
        var lookAlikes = await catalog.FindLookAlikesAsync(
            [.. queue.Where(BringsABeer).Select(toCheck => WithoutAlcoholFreeWords(toCheck.Beer))],
            beersToCheck,
            SortedLimit,
            cancellationToken);
        return [.. queue.Select(Examine)];

        ExaminedAddition Examine(AdditionToCheck toCheck)
        {
            var similarCode = BringsACode(toCheck)
                ? similarCodes.FirstOrDefault(known => known.Code.Gtin.IsSimilarTo(toCheck.Addition.Gtin))
                : null;
            return new ExaminedAddition(
                toCheck,
                BringsABeer(toCheck) ? Sort(toCheck.Beer, WithBeerOf(similarCode, lookAlikes[toCheck.Beer.Id])) : [],
                similarCode);
        }

        IEnumerable<Beer> WithBeerOf(CatalogMatch? similarCode, IEnumerable<Beer> found) =>
            similarCode?.Beer is { } beer && !beersToCheck.Contains(beer.Id)
                ? found.Prepend(beer).DistinctBy(known => known.Id)
                : found;
    }

    private static IReadOnlyList<Beer> Sort(Beer beer, IEnumerable<Beer> found) =>
        [.. found.Where(known => known.IsAlcoholFree == beer.IsAlcoholFree).Take(LookAlikeLimit)];

    private static Beer WithoutAlcoholFreeWords(Beer beer) => beer with { Name = AlcoholFree.Unsaid(beer.Name) };

    private static bool BringsACode(AdditionToCheck toCheck) => toCheck.Addition.Kind != AdditionKind.Photo;

    private static bool BringsABeer(AdditionToCheck toCheck) => toCheck.Addition.Kind == AdditionKind.NewBeer;
}
