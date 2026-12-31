using Decaps.Application.Members;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record Recipient(
    MemberId Id,
    ShownMember Member,
    bool HasBeer,
    bool IsSent);
