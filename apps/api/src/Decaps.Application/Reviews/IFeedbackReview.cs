using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public sealed record FeedbackToCheck(Feedback Feedback, Member Member);

public interface IFeedbackReview
{
    Task<IReadOnlyList<FeedbackToCheck>> ReadFeedbackAsync(int limit, CancellationToken cancellationToken);

    Task<bool> HandleAsync(FeedbackId feedback, CancellationToken cancellationToken);
}
