using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record MemberSummary(
    Username Username,
    BadgeColor BadgeColor,
    PhotoName? Photo,
    int BeerCount,
    bool IsFollowed);
