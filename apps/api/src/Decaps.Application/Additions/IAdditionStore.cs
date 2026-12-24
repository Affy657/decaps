using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public interface IAdditionStore
{
    Task<int> CountSinceAsync(MemberId member, DateTimeOffset since, CancellationToken cancellationToken);

    Task<bool> TryAddAsync(Addition addition, BeerCode code, Beer? newBeer, CancellationToken cancellationToken);

    Task<PhotoName?> FindPhotoAsync(MemberId member, BeerId beer, CancellationToken cancellationToken);
}
