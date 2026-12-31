using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public interface IAdditionStore
{
    Task<bool> IsBlockedAsync(MemberId member, CancellationToken cancellationToken);

    Task<bool> HasAddedCodeAsync(MemberId member, CancellationToken cancellationToken);

    Task<int> CountSinceAsync(MemberId member, DateTimeOffset since, CancellationToken cancellationToken);

    Task AnnouncePhotoAsync(PhotoName photo, DateTimeOffset now, CancellationToken cancellationToken);

    Task<AdditionOutcome> AddUnlessTooManyAsync(
        Addition addition,
        BeerCode? code,
        Beer? newBeer,
        AdditionLimit limit,
        CancellationToken cancellationToken);

    Task<AdditionOutcome> AddFoundAsync(Addition found, AdditionLimit limit, CancellationToken cancellationToken);

    Task<PhotoName?> FindPhotoToKeepAsync(MemberId member, BeerId beer, BeerFormat format, CancellationToken cancellationToken);

    Task<PhotoName?> FindPhotoAsync(MemberId member, BeerId beer, BeerFormat format, CancellationToken cancellationToken);
}
