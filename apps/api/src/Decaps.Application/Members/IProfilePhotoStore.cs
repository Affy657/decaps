using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Members;

public interface IProfilePhotoStore
{
    Task<bool> IsShownAsync(PhotoName photo, CancellationToken cancellationToken);

    Task AnnounceAsync(PhotoName photo, DateTimeOffset now, CancellationToken cancellationToken);

    Task<Member> ReplaceAsync(MemberId member, PhotoName? photo, CancellationToken cancellationToken);
}
