namespace Decaps.Application.Friends;

public sealed record SentBeers(IReadOnlyList<ReceivedBeer> Received, IReadOnlyList<TastedBeer> Tasted);
