using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCheerStore(DecapsDbContext context) : ICheerStore
{
    public Task<NewBeer?> FindNewBeerAsync(
        MemberId reader,
        Username owner,
        BeerId beer,
        CancellationToken cancellationToken) =>
        context.MembersNamedFor(reader, owner)
            .Join(
                context.CollectedBeers.Where(collected =>
                    collected.BeerId == beer && collected.Formats.Any(format => format.RemovedAt == null)),
                member => member.Id,
                collected => collected.MemberId,
                (_, collected) => collected)
            .Join(
                context.Beers,
                collected => collected.BeerId,
                known => known.Id,
                (collected, known) => new NewBeer(collected.MemberId, collected.ScanId, known.Name))
            .SingleOrDefaultAsync(cancellationToken);

    public Task<bool> TryAddAsync(Cheer cheer, CancellationToken cancellationToken)
    {
        context.Cheers.Add(cheer);
        return context.TrySaveChangesAsync(cancellationToken);
    }

    public Task RemoveAsync(MemberId member, NewBeer newBeer, CancellationToken cancellationToken) =>
        context.Cheers
            .Where(cheer => cheer.MemberId == member && cheer.FriendId == newBeer.Friend && cheer.ScanId == newBeer.Scan)
            .ExecuteDeleteAsync(cancellationToken);
}
