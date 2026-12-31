using AwesomeAssertions;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using static Decaps.UnitTests.SampleMembers;

namespace Decaps.UnitTests;

public sealed class AnnounceApprovalsTests
{
    private const string PhoneOfAdrien = "https://web.push.apple.com/adrien";
    private const string PhoneOfLucas = "https://web.push.apple.com/lucas";

    private static readonly DateTimeOffset Now = new(2026, 12, 31, 16, 40, 0, TimeSpan.Zero);
    private static readonly Notification Blonde =
        new Notification.AdditionApproved(SampleBeers.Blonde.Id, SampleBeers.Blonde.Name);

    private static readonly Notification Photo =
        new Notification.PhotoApproved(SampleBeers.Blonde.Id, SampleBeers.Blonde.Name, IsInCatalog: true);

    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas } };
    private readonly ApprovalsWaiting _approvals = new();
    private readonly InMemoryDevices _devices = new();
    private readonly InMemoryMutedNotifications _muted = new();
    private readonly InMemoryReceivedNotifications _received = new();
    private readonly PassingTime _time = new(Now);
    private readonly ApprovalsToTell _toTell;

    public AnnounceApprovalsTests()
    {
        _toTell = new ApprovalsToTell(_time);
        _devices.Add(Adrien, PhoneOfAdrien);
        _devices.Add(Lucas, PhoneOfLucas);
    }

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Keeps_each_approval_in_the_app_at_once()
    {
        await ApproveAsync((Adrien, Blonde), (Lucas, Photo));

        _received.Kept.Select(kept => (kept.RecipientId, kept.Kind)).Should().Equal(
            (Adrien.Id, NotificationKind.AdditionApproved),
            (Lucas.Id, NotificationKind.PhotoApproved));
        _devices.Pushed.Should().BeEmpty();
    }

    [Fact]
    public async Task Rings_once_for_all_the_approvals_that_follow_each_other()
    {
        await ApproveAsync((Adrien, Blonde));
        await WaitAsync(ApprovalsToTell.Calm - TimeSpan.FromSeconds(1));
        await ApproveAsync((Adrien, Photo));
        await ApproveAsync((Adrien, Blonde));
        await WaitAsync(ApprovalsToTell.Calm - TimeSpan.FromSeconds(1));
        _devices.Pushed.Should().BeEmpty();

        await WaitAsync(TimeSpan.FromSeconds(1));
        await WaitAsync(ApprovalsToTell.Calm);

        _devices.Pushed.Should().Equal(new Pushed(
            PhoneOfAdrien,
            new Notification.SeveralApproved(NotificationKind.AdditionApproved, Count: 3),
            MemberLanguage.French,
            NewCount: 3));
    }

    [Fact]
    public async Task Names_the_beer_of_a_single_approval()
    {
        await ApproveAsync((Adrien, Blonde));

        await WaitAsync(ApprovalsToTell.Calm);

        _devices.Pushed.Should().Equal(new Pushed(PhoneOfAdrien, Blonde, MemberLanguage.French));
    }

    [Fact]
    public async Task Never_holds_a_member_back_for_the_approvals_of_another()
    {
        await ApproveAsync((Adrien, Blonde));
        _time.Pass(ApprovalsToTell.Calm);
        await ApproveAsync((Lucas, Photo));

        await WaitAsync(TimeSpan.Zero);

        _devices.Pushed.Should().ContainSingle().Which.Address.Should().Be(PhoneOfAdrien);
    }

    [Fact]
    public async Task Tells_only_what_the_member_has_not_seen_in_the_app()
    {
        await ApproveAsync((Adrien, Blonde), (Adrien, Blonde), (Lucas, Blonde));
        _received.SeeAll();
        await ApproveAsync((Adrien, Photo));

        await WaitAsync(ApprovalsToTell.Calm);

        _devices.Pushed.Select(pushed => pushed.Notification).Should().Equal(Photo);
    }

    [Fact]
    public async Task Leaves_out_the_kinds_that_the_member_muted()
    {
        _muted.Mute(Adrien, NotificationKind.AdditionApproved);
        await ApproveAsync((Adrien, Blonde), (Adrien, Photo), (Adrien, Photo));

        await WaitAsync(ApprovalsToTell.Calm);

        _devices.Pushed.Select(pushed => pushed.Notification).Should().Equal(
            new Notification.SeveralApproved(NotificationKind.PhotoApproved, Count: 2));
    }

    [Fact]
    public async Task Tells_everything_at_once_when_asked()
    {
        await ApproveAsync((Adrien, Blonde), (Lucas, Photo));

        await Tell().TellAllAsync(Cancelled);

        _devices.Pushed.Select(pushed => pushed.Address).Should().BeEquivalentTo(PhoneOfAdrien, PhoneOfLucas);
    }

    [Fact]
    public async Task Tells_the_others_when_one_member_cannot_be_told()
    {
        _accounts.Members.Remove(Adrien);
        await ApproveAsync((Adrien, Blonde), (Lucas, Photo));

        var telling = () => Tell().TellAllAsync(Cancelled);

        await telling.Should().ThrowAsync<AggregateException>();
        _devices.Pushed.Should().ContainSingle().Which.Address.Should().Be(PhoneOfLucas);
    }

    private Task ApproveAsync(params (Member Member, Notification Approval)[] approved)
    {
        _approvals.Next = [.. approved.Select(approval => (approval.Member.Id, approval.Approval))];
        return new AnnounceApprovals(_approvals, _received, _toTell, _time).ExecuteAsync(Cancelled);
    }

    private Task WaitAsync(TimeSpan passed)
    {
        _time.Pass(passed);
        return Tell().TellCalmAsync(Cancelled);
    }

    private TellApprovals Tell() => new(
        _toTell,
        _received,
        _muted,
        new NotifyMember(_devices, _accounts, _muted, _received, _devices, _time));

    private sealed class ApprovalsWaiting : IApprovals
    {
        public IReadOnlyList<(MemberId Member, Notification Approval)> Next { get; set; } = [];

        public Task<IReadOnlyList<(MemberId Member, Notification Approval)>> TakeAsync(
            DateTimeOffset since,
            CancellationToken cancellationToken) => Task.FromResult(Next);
    }

    private sealed class PassingTime(DateTimeOffset start) : TimeProvider
    {
        private DateTimeOffset _now = start;

        public void Pass(TimeSpan time) => _now += time;

        public override DateTimeOffset GetUtcNow() => _now;
    }
}
