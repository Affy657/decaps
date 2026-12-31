using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public sealed class ReadAdditionPhoto(IAdditionReview review, IPhotoStore photos)
{
    public async Task<Photo?> ExecuteAsync(AdditionId addition, CancellationToken cancellationToken) =>
        await ReadAsync(await review.FindPhotoAsync(addition, cancellationToken), cancellationToken);

    public async Task<Photo?> ExecuteOfBackAsync(AdditionId addition, CancellationToken cancellationToken) =>
        await ReadAsync(await review.FindBackPhotoAsync(addition, cancellationToken), cancellationToken);

    public async Task<IReadOnlyList<Photo>> ExecuteToCheckAsync(AdditionId addition, CancellationToken cancellationToken)
    {
        var toCheck = await review.FindToCheckAsync(addition, cancellationToken);
        var front = await ReadAsync(toCheck?.Photo, cancellationToken);
        var back = await ReadAsync(toCheck?.BackPhoto, cancellationToken);
        return [.. new[] { front, back }.OfType<Photo>()];
    }

    private async Task<Photo?> ReadAsync(PhotoName? name, CancellationToken cancellationToken) =>
        name is { } known ? await photos.ReadAsync(known, cancellationToken) : null;
}
