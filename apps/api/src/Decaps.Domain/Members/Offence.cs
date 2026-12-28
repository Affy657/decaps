using Decaps.Domain.Beers;

namespace Decaps.Domain.Members;

public sealed record Offence(StrikeReason Reason, BeerName? BeerName = null, bool IsSerious = false);
