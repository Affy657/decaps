using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record MemberSummary(Username Username, BadgeColor BadgeColor, int BeerCount, bool IsFollowed);
