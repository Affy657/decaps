using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCollectionStore(DecapsDbContext context) : ICollectionStore
{
    public Task<CollectedBeer?> FindAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        context.CollectedBeers.SingleOrDefaultAsync(
            collected => collected.MemberId == member && collected.BeerId == beer,
            cancellationToken);

    public Task<CollectedBeer?> FindForScanAsync(
        MemberId member,
        BeerId beer,
        ScanId scan,
        CancellationToken cancellationToken) =>
        context.CollectedBeers
            .Where(collected => collected.MemberId == member)
            .Where(collected => collected.BeerId == beer || collected.Formats.Any(format => format.ScanId == scan))
            .OrderByDescending(collected => collected.Formats.Any(format => format.ScanId == scan))
            .FirstOrDefaultAsync(cancellationToken);

    public async Task<bool> TrySaveAsync(CollectedBeer collected, CancellationToken cancellationToken)
    {
        var entry = context.Entry(collected);
        if (entry.State == EntityState.Detached)
        {
            context.Add(collected);
        }

        entry.Property<int>(CollectedBeerConfiguration.Version).CurrentValue++;
        if (collected.IsForgotten)
        {
            context.Remove(collected);
        }

        var isSaved = await context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                await LockAsync(collected, cancelled);
                if (!await context.TrySaveChangesAsync(cancelled, acceptChanges: false))
                {
                    return false;
                }

                await transaction.CommitAsync(cancelled);
                return true;
            },
            cancellationToken);
        context.ChangeTracker.AcceptAllChanges();
        return isSaved;
    }

    public async Task<OwnedBeers> ReadAsync(MemberId member, CancellationToken cancellationToken)
    {
        var beers = await context.CollectedBeers
            .AsNoTracking()
            .Where(collected => collected.MemberId == member && collected.Formats.Any(format => format.RemovedAt == null))
            .OrderByDescending(collected => collected.AddedAt)
            .Join(context.Beers, collected => collected.BeerId, beer => beer.Id, (collected, beer) => new { collected, beer })
            .ToListAsync(cancellationToken);
        var codes = beers.SelectMany(owned => owned.collected.Formats).Select(format => format.Code).ToHashSet();
        var volumes = await context.BeerCodes
            .Where(code => codes.Contains(code.Gtin))
            .ToDictionaryAsync(code => code.Gtin, code => code.VolumeCentiliters, cancellationToken);

        var photographed = await context.PhotosOf(member).Select(addition => addition.BeerId).ToHashSetAsync(cancellationToken);

        return new OwnedBeers([.. beers.Select(owned => OwnedBeer.From(
            owned.beer,
            owned.collected,
            photographed.Contains(owned.beer.Id),
            volumes))]);
    }

    private Task<int> LockAsync(CollectedBeer collected, CancellationToken cancellationToken) =>
        context.Database.ExecuteSqlAsync(
            $"""
            SELECT 1 FROM collection_beers
            WHERE member_id = {collected.MemberId.Value} AND beer_id = {collected.BeerId.Value}
            FOR UPDATE
            """,
            cancellationToken);
}
