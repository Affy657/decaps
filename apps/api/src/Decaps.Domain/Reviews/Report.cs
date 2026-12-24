using Decaps.Domain.Members;

namespace Decaps.Domain.Reviews;

public sealed class Report : Contribution
{
    private Report()
    {
    }

    public ReportId Id { get; private init; }

    public MemberId ReportedMemberId { get; private init; }

    public ReportSubject Subject { get; private init; }

    public string Content { get; private init; } = string.Empty;

    public DateTimeOffset ReportedAt { get; private init; }

    public static Report? Open(MemberId reporter, Member reported, ReportSubject subject, DateTimeOffset at) =>
        reported.ContentOf(subject) is { Length: > 0 } content
            ? new Report
            {
                Id = new ReportId(Guid.CreateVersion7(at)),
                MemberId = reporter,
                ReportedMemberId = reported.Id,
                Subject = subject,
                Content = content,
                ReportedAt = at,
            }
            : null;

    public bool IsShownBy(Member reported) => reported.ContentOf(Subject) == Content;
}
