using Decaps.Application.Photos;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Members;

public sealed class ShowProfilePhoto(IProfilePhotoStore profilePhotos, IPhotoStore photos, TimeProvider time)
{
    public async Task<Member?> ReplaceAsync(MemberId member, Photo taken, CancellationToken cancellationToken)
    {
        if (ProfilePhoto.Prepare(taken) is not { } prepared)
        {
            return null;
        }

        var name = PhotoName.Generate();
        await profilePhotos.AnnounceAsync(name, time.GetUtcNow(), CancellationToken.None);
        await photos.SaveAsync(name, prepared, CancellationToken.None);
        return await profilePhotos.ReplaceAsync(member, name, CancellationToken.None);
    }

    public async Task<Photo?> ReadAsync(string typedName, CancellationToken cancellationToken) =>
        PhotoName.TryCreate(typedName, out var name) && await profilePhotos.IsShownAsync(name, cancellationToken)
            ? await photos.ReadAsync(name, cancellationToken)
            : null;
}
