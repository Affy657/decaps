using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record RecipientResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? Photo,
    bool HasBeer,
    bool IsSent)
{
    public static RecipientResponse From(Recipient recipient) => new(
        recipient.Member.Username.Value,
        recipient.Member.BadgeColor,
        recipient.Member.Tier,
        ProfilePhotoEndpoints.AddressOf(recipient.Member.Photo),
        recipient.HasBeer,
        recipient.IsSent);
}
