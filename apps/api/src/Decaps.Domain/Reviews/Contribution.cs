using Decaps.Domain.Members;

namespace Decaps.Domain.Reviews;

public abstract class Contribution
{
    public MemberId? MemberId { get; protected init; }

    public ReviewStatus Status { get; private set; } = ReviewStatus.ToCheck;

    public DateTimeOffset? DecidedAt { get; private set; }

    public bool Approve(DateTimeOffset at) => Decide(ReviewStatus.Approved, at);

    public virtual bool Reject(DateTimeOffset at) => Decide(ReviewStatus.Rejected, at);

    private bool Decide(ReviewStatus decision, DateTimeOffset at)
    {
        if (Status == ReviewStatus.ToCheck)
        {
            Status = decision;
            DecidedAt = at;
        }

        return Status == decision;
    }
}
