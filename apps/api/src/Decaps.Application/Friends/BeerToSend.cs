using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record BeerToSend(Beer Beer, IReadOnlyList<Recipient> Recipients);
