using Decaps.Domain.Members;

namespace Decaps.Domain.Notifications;

public sealed record NotificationSender(MemberId Id, Username Username)
{
    public static NotificationSender Of(Member member) => new(member.Id, member.Username);
}
