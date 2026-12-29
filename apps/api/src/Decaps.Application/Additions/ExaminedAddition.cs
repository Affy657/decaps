using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Application.Additions;

public sealed record ExaminedAddition(
    AdditionToCheck ToCheck,
    IReadOnlyList<Beer> LookAlikes,
    CatalogMatch? SimilarCode);
