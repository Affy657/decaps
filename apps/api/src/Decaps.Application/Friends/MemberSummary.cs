using Decaps.Application.Members;
using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record MemberSummary(
    ShownMember Member,
    int BeerCount,
    bool IsFollowed);
