using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public sealed class ReadAdditionPhoto(IAdditionReview review, IPhotoStore photos)
{
    public async Task<Photo?> ExecuteAsync(AdditionId addition, CancellationToken cancellationToken) =>
        await review.FindPhotoAsync(addition, cancellationToken) is { } name
            ? await photos.ReadAsync(name, cancellationToken)
            : null;
}
