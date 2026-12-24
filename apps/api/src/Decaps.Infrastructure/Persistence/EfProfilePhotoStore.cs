using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfProfilePhotoStore(DecapsDbContext context) : IProfilePhotoStore
{
    public Task<bool> IsShownAsync(PhotoName photo, CancellationToken cancellationToken) =>
        context.ProfilePhotos.AnyAsync(shown => shown.Name == photo && shown.MemberId != null, cancellationToken);

    public async Task<Member> ReplaceAsync(MemberId member, PhotoName? photo, CancellationToken cancellationToken)
    {
        while (true)
        {
            var stored = await context.Members.SingleAsync(candidate => candidate.Id == member, cancellationToken);
            stored.Show(photo);
            if (await context.TrySaveChangesAsync(cancellationToken))
            {
                return stored;
            }
        }
    }
}
