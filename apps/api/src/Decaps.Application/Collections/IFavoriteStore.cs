using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public interface IFavoriteStore
{
    Task<bool> ReplaceIfOwnedAsync(MemberId member, Favorites favorites, CancellationToken cancellationToken);
}
