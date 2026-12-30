using Decaps.Domain.Beers;
using Decaps.Domain.Extras;

namespace Decaps.Application.Friends;

public sealed record MemberExtra(Extra Extra, DateTimeOffset AddedAt, Rating? Rating);
