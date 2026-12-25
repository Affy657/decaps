using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record PublicProfile(
    Username Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    MemberLanguage Language,
    int BeerCount,
    int FormatCount);
