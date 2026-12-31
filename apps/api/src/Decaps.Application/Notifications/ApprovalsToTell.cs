using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public sealed class ApprovalsToTell(TimeProvider time)
{
    public static readonly TimeSpan Calm = TimeSpan.FromMinutes(10);

    private readonly Lock _turn = new();
    private readonly Dictionary<MemberId, Waiting> _waiting = [];

    public void Add(MemberId member, KeptApproval approval)
    {
        lock (_turn)
        {
            var approvals = _waiting.GetValueOrDefault(member)?.Approvals ?? [];
            _waiting[member] = new Waiting([.. approvals, approval], time.GetUtcNow());
        }
    }

    public IReadOnlyList<(MemberId Member, IReadOnlyList<KeptApproval> Approvals)> TakeCalm() =>
        TakeUntil(time.GetUtcNow() - Calm);

    public IReadOnlyList<(MemberId Member, IReadOnlyList<KeptApproval> Approvals)> TakeAll() =>
        TakeUntil(DateTimeOffset.MaxValue);

    private List<(MemberId, IReadOnlyList<KeptApproval>)> TakeUntil(DateTimeOffset latest)
    {
        lock (_turn)
        {
            var taken = _waiting.Where(waiting => waiting.Value.LastAt <= latest).ToList();
            foreach (var (member, _) in taken)
            {
                _waiting.Remove(member);
            }

            return taken.ConvertAll(waiting => (waiting.Key, waiting.Value.Approvals));
        }
    }

    private sealed record Waiting(IReadOnlyList<KeptApproval> Approvals, DateTimeOffset LastAt);
}
