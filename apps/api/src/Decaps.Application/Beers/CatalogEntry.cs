using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record CatalogEntry(Beer Beer, int MemberCount, int CodeCount, bool IsToCheck);
