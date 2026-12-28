using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record Recipient(
    MemberId Id,
    Username Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    PhotoName? Photo,
    bool HasBeer,
    bool IsSent);
