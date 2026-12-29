using Decaps.Application.Photos;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public sealed class ReadExtraPhoto(IExtraAdditions additions, IExtraReview review, IPhotoStore photos)
{
    public async Task<Photo?> OfMemberAsync(MemberId member, ExtraId extra, CancellationToken cancellationToken) =>
        await ReadAsync(await additions.FindPhotoAsync(member, extra, cancellationToken), cancellationToken);

    public async Task<Photo?> OfAdditionAsync(ExtraAdditionId addition, CancellationToken cancellationToken) =>
        await ReadAsync(await review.FindPhotoAsync(addition, cancellationToken), cancellationToken);

    private async Task<Photo?> ReadAsync(PhotoName? photo, CancellationToken cancellationToken) =>
        photo is { } name ? await photos.ReadAsync(name, cancellationToken) : null;
}
