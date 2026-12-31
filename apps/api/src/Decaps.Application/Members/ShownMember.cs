using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Members;

public sealed record ShownMember(Username Username, BadgeColor BadgeColor, Tier? Tier, PhotoName? Photo)
{
    public static ShownMember Of(Member member, Tier? tier) =>
        new(member.Username, member.BadgeColor, tier, member.Photo?.Name);
}
