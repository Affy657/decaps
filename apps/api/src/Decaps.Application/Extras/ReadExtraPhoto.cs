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
        await review.FindPhotoAsync(addition, cancellationToken) is { } name
            ? await photos.ReadAsync(name, cancellationToken)
            : null;
}
