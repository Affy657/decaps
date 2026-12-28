using Decaps.Application.Photos;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public sealed class ReadReportedPhoto(IReportReview review, IPhotoStore photos)
{
    public async Task<Photo?> ExecuteAsync(ReportId report, CancellationToken cancellationToken) =>
        await review.FindPhotoAsync(report, cancellationToken) is { } name
            ? await photos.ReadAsync(name, cancellationToken)
            : null;
}
