using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record MemberSummary(
    Username Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    PhotoName? Photo,
    int BeerCount,
    bool IsFollowed);
