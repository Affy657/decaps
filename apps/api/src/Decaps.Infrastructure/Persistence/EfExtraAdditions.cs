using Decaps.Application.Additions;
using Decaps.Application.Extras;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfExtraAdditions(DecapsDbContext context) : IExtraAdditions
{
    public Task<AdditionOutcome> AddUnlessTooManyAsync(
        ExtraAddition addition,
        Extra extra,
        AdditionLimit limit,
        CancellationToken cancellationToken) =>
        context.AddUnlessTooManyAsync(
            new SentAddition(
                addition.Gtin,
                context.ExtraAdditions.Where(saved => saved.Id == addition.Id),
                context.BeerCodes.Where(known => known.Gtin == addition.Gtin),
                addition.Photo,
                [extra, new ExtraCode(addition.Gtin, extra.Id), addition]),
            limit,
            cancellationToken);

    public Task<PhotoName?> FindPhotoAsync(MemberId member, ExtraId extra, CancellationToken cancellationToken) =>
        context.ExtraPhotosOf(member)
            .Where(addition => addition.ExtraId == extra)
            .Select(addition => addition.Photo)
            .FirstOrDefaultAsync(cancellationToken);
}
