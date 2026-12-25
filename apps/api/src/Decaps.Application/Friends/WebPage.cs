namespace Decaps.Application.Friends;

public sealed record WebPage(Uri Address, string Html, IReadOnlyDictionary<string, string> Protections);
