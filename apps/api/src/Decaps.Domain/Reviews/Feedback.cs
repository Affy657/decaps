using Decaps.Domain.Members;

namespace Decaps.Domain.Reviews;

public sealed class Feedback
{
    private Feedback()
    {
    }

    public FeedbackId Id { get; private init; }

    public MemberId MemberId { get; private init; }

    public FeedbackKind Kind { get; private init; }

    public FeedbackText Text { get; private init; }

    public DateTimeOffset SentAt { get; private init; }

    public DateTimeOffset? HandledAt { get; private set; }

    public static Feedback Send(MemberId member, FeedbackKind kind, FeedbackText text, DateTimeOffset at) => new()
    {
        Id = new FeedbackId(Guid.CreateVersion7(at)),
        MemberId = member,
        Kind = kind,
        Text = text,
        SentAt = at,
    };

    public void Handle(DateTimeOffset at) => HandledAt ??= at;
}
