using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record BeerToSend(Beer Beer, bool IsChecked, IReadOnlyList<Recipient> Recipients);
