using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public sealed class ReadAdditionPhoto(IAdditionReview review, IPhotoStore photos)
{
    public async Task<Photo?> ExecuteAsync(AdditionId addition, CancellationToken cancellationToken) =>
        await ReadAsync(await review.FindPhotoAsync(addition, cancellationToken), cancellationToken);

    public async Task<Photo?> ExecuteToCheckAsync(AdditionId addition, CancellationToken cancellationToken) =>
        await ReadAsync((await review.FindToCheckAsync(addition, cancellationToken))?.Photo, cancellationToken);

    private async Task<Photo?> ReadAsync(PhotoName? name, CancellationToken cancellationToken) =>
        name is { } known ? await photos.ReadAsync(known, cancellationToken) : null;
}
