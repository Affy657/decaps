namespace Decaps.Application.Members;

public sealed record LoginCodeHistory(
    IReadOnlyList<DateTimeOffset> ForTheAddress,
    IReadOnlyList<DateTimeOffset> EmailedToEveryone,
    IReadOnlyList<DateTimeOffset> EmailedByInvitation);
