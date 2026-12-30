using AwesomeAssertions;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using static Decaps.UnitTests.SampleMembers;

namespace Decaps.UnitTests;

public sealed class AnnounceApprovalsTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 30, 12, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task Keeps_each_approval_for_its_member()
    {
        var received = new InMemoryReceivedNotifications();
        var deliver = received.Deliver(new InMemoryDevices(), new InMemoryAccounts { Members = { Adrien, Lucas } }, new FixedTime(Now));

        await new AnnounceApprovals(new TwoApprovals(), deliver, new FixedTime(Now))
            .ExecuteAsync(TestContext.Current.CancellationToken);

        received.Kept.Select(kept => (kept.RecipientId, kept.Kind)).Should().Equal(
            (Adrien.Id, NotificationKind.AdditionApproved),
            (Lucas.Id, NotificationKind.PhotoApproved));
    }

    private sealed class TwoApprovals : IApprovals
    {
        public Task<IReadOnlyList<(MemberId Member, Notification Approval)>> TakeAsync(
            DateTimeOffset since,
            CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyList<(MemberId Member, Notification Approval)>>(
            [
                (Adrien.Id, new Notification.AdditionApproved(SampleBeers.Blonde.Id, SampleBeers.Blonde.Name)),
                (Lucas.Id, new Notification.PhotoApproved(SampleBeers.Blonde.Id, SampleBeers.Blonde.Name, IsInCatalog: true)),
            ]);
    }
}
