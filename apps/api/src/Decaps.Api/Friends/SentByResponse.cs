using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record SentByResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? Photo,
    SentWord Word,
    decimal? Rating)
{
    public static SentByResponse From(SentBy sender) => new(
        sender.Member.Username.Value,
        sender.Member.BadgeColor,
        sender.Member.Tier,
        ProfilePhotoEndpoints.AddressOf(sender.Member.Photo),
        sender.Word,
        sender.Rating?.Stars);

    public static IReadOnlyList<SentByResponse> From(IReadOnlyList<SentBy> senders) => [.. senders.Select(From)];
}
