using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfAdditionStore(DecapsDbContext context) : IAdditionStore
{
    public Task<int> CountSinceAsync(MemberId member, DateTimeOffset since, CancellationToken cancellationToken) =>
        context.Additions.CountAsync(
            addition => addition.MemberId == member && addition.AddedAt > since,
            cancellationToken);

    public Task<bool> TryAddAsync(Addition addition, BeerCode code, Beer? newBeer, CancellationToken cancellationToken)
    {
        if (newBeer is not null)
        {
            context.Add(newBeer);
        }

        context.AddRange(code, addition);
        return context.TrySaveChangesAsync(cancellationToken);
    }

    public Task<PhotoName?> FindPhotoAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        context.PhotosOf(member)
            .Where(addition => addition.BeerId == beer)
            .OrderByDescending(addition => addition.AddedAt)
            .Select(addition => (PhotoName?)addition.Photo)
            .FirstOrDefaultAsync(cancellationToken);
}
