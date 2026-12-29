using Decaps.Application.Photos;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public sealed record OwnPhoto(PhotoName Name, Photo Content);

public sealed class ReadOwnPhoto(IAdditionStore additions, IPhotoStore photos)
{
    public async Task<OwnPhoto?> ExecuteAsync(MemberId member, BeerId beer, BeerFormat format, CancellationToken cancellationToken) =>
        await additions.FindPhotoAsync(member, beer, format, cancellationToken) is { } name
        && await photos.ReadAsync(name, cancellationToken) is { } photo
            ? new OwnPhoto(name, photo)
            : null;
}
