using Decaps.Application.Additions;
using Decaps.Application.Photos;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public sealed class ReadExtraPhoto(IExtraAdditions additions, IExtraReview review, IPhotoStore photos)
{
    public async Task<OwnPhoto?> OfMemberAsync(MemberId member, ExtraId extra, CancellationToken cancellationToken) =>
        await additions.FindPhotoAsync(member, extra, cancellationToken) is { } name
        && await photos.ReadAsync(name, cancellationToken) is { } photo
            ? new OwnPhoto(name, photo)
            : null;

    public async Task<Photo?> OfAdditionAsync(ExtraAdditionId addition, CancellationToken cancellationToken) =>
        await ReadAsync(await review.FindPhotoAsync(addition, cancellationToken), cancellationToken);

    public async Task<Photo?> OfAdditionToCheckAsync(ExtraAdditionId addition, CancellationToken cancellationToken) =>
        await ReadAsync((await review.FindToCheckAsync(addition, cancellationToken))?.Addition.Photo, cancellationToken);

    private async Task<Photo?> ReadAsync(PhotoName? name, CancellationToken cancellationToken) =>
        name is { } known ? await photos.ReadAsync(known, cancellationToken) : null;
}
