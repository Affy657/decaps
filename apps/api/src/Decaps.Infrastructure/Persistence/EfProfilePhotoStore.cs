using Decaps.Application;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfProfilePhotoStore(DecapsDbContext context) : IProfilePhotoStore
{
    public Task<bool> IsShownAsync(PhotoName photo, CancellationToken cancellationToken) =>
        context.ProfilePhotos.AnyAsync(shown => shown.Name == photo && shown.MemberId != null, cancellationToken);

    public Task AnnounceAsync(PhotoName photo, DateTimeOffset now, CancellationToken cancellationToken)
    {
        context.ProfilePhotos.Add(ProfilePhoto.Announce(photo, now));
        return context.SaveChangesAsync(cancellationToken);
    }

    public Task<Member> ReplaceAsync(MemberId member, PhotoName? photo, CancellationToken cancellationToken) =>
        Attempts.UntilAnsweredAsync<Member>(async () =>
        {
            var stored = await context.Members.SingleAsync(candidate => candidate.Id == member, cancellationToken);
            stored.Show(photo is { } name
                ? await context.ProfilePhotos.SingleAsync(announced => announced.Name == name, cancellationToken)
                : null);
            return await context.TrySaveChangesAsync(cancellationToken) ? stored : null;
        });
}
