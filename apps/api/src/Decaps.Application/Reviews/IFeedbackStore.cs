using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public interface IFeedbackStore
{
    Task<bool> AddUnlessTooManyAsync(Feedback feedback, FeedbackLimit limit, CancellationToken cancellationToken);
}
