using Decaps.Api.Extras;
using Decaps.Application.Friends;

namespace Decaps.Api.Friends;

public sealed record MemberExtraResponse(ExtraResponse Extra, DateTimeOffset AddedAt, decimal? Rating)
{
    public static MemberExtraResponse From(MemberExtra owned) =>
        new(ExtraResponse.From(owned.Extra), owned.AddedAt, owned.Rating?.Stars);
}
