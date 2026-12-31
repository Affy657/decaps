using Decaps.Application.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public interface IExtraAdditions
{
    Task<AdditionOutcome> AddUnlessTooManyAsync(
        ExtraAddition addition,
        Extra extra,
        AdditionLimit limit,
        CancellationToken cancellationToken);

    Task<AdditionOutcome> AddFoundAsync(
        ExtraAddition found,
        BeerFormat format,
        AdditionLimit limit,
        CancellationToken cancellationToken);

    Task<PhotoName?> FindPhotoAsync(MemberId member, ExtraId extra, CancellationToken cancellationToken);
}
