using AwesomeAssertions;
using Decaps.Domain.Notifications;
using static Decaps.UnitTests.SampleBeers;
using static Decaps.UnitTests.SampleMembers;

namespace Decaps.UnitTests;

public sealed class ReceivedNotificationTests
{
    public static TheoryData<Notification, int> Earnings => new()
    {
        { new Notification.AdditionApproved(Blonde.Id, Blonde.Name), 5 },
        { new Notification.PhotoApproved(Blonde.Id, Blonde.Name, IsInCatalog: true), 5 },
        { new Notification.PhotoApproved(Blonde.Id, Blonde.Name, IsInCatalog: true, IsRewarded: false), 0 },
        { new Notification.ChangeApproved(Blonde.Id, Blonde.Name, EarnedFacts: 3), 15 },
        { new Notification.ChangeApproved(Blonde.Id, Blonde.Name, EarnedFacts: 0), 0 },
        { new Notification.CheerReceived(new NotificationSender(Lucas.Id, Lucas.Username), Blonde.Id, Blonde.Name), 0 },
    };

    [Theory]
    [MemberData(nameof(Earnings))]
    public void Tells_the_experience_that_an_approval_gave(Notification notification, int expected)
    {
        ReceivedNotification.Of(notification, Adrien.Id, DateTimeOffset.UnixEpoch)
            .EarnedExperience.Should().Be(expected);
    }
}
