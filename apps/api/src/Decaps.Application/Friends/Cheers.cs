using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record Cheers(bool IsYours, IReadOnlyList<Username> Others);
