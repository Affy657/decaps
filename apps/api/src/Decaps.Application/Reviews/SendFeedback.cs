using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public sealed class SendFeedback(IFeedbackStore store, TimeProvider time)
{
    public const int DailyLimit = 20;

    private static readonly TimeSpan Day = TimeSpan.FromDays(1);

    public Task<bool> ExecuteAsync(
        MemberId member,
        FeedbackKind kind,
        FeedbackText text,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        return store.AddUnlessTooManyAsync(
            Feedback.Send(member, kind, text, now),
            new FeedbackLimit(DailyLimit, now - Day),
            cancellationToken);
    }
}
