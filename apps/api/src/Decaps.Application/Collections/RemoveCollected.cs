using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class RemoveCollected(ICollectionStore collections, TimeProvider time)
{
    public Task<bool> RemoveBeerAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        collections.ChangeAsync(
            member,
            beer,
            collected =>
            {
                collected.Remove(time.GetUtcNow());
                return true;
            },
            cancellationToken);

    public Task<bool> RestoreBeerAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        collections.ChangeAsync(
            member,
            beer,
            collected =>
            {
                collected.Restore();
                return true;
            },
            cancellationToken);

    public Task<bool> RemoveFormatAsync(
        MemberId member,
        BeerId beer,
        BeerFormat format,
        CancellationToken cancellationToken) =>
        collections.ChangeAsync(member, beer, collected => collected.RemoveFormat(format, time.GetUtcNow()), cancellationToken);

    public Task<bool> RestoreFormatAsync(
        MemberId member,
        BeerId beer,
        BeerFormat format,
        CancellationToken cancellationToken) =>
        collections.ChangeAsync(member, beer, collected => collected.RestoreFormat(format), cancellationToken);
}
