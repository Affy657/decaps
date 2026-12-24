using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCollectionStore(DecapsDbContext context) : ICollectionStore
{
    public Task<CollectedBeer?> FindAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        context.CollectedBeers.SingleOrDefaultAsync(
            collected => collected.MemberId == member && collected.BeerId == beer,
            cancellationToken);

    public async Task<bool> TrySaveAsync(CollectedBeer collected, CancellationToken cancellationToken)
    {
        if (context.Entry(collected).State == EntityState.Detached)
        {
            context.Add(collected);
        }

        try
        {
            await context.SaveChangesAsync(cancellationToken);
            return true;
        }
        catch (DbUpdateException conflict)
            when (conflict.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            context.ChangeTracker.Clear();
            return false;
        }
    }

    public async Task<OwnedBeers> ReadAsync(MemberId member, CancellationToken cancellationToken)
    {
        var mine = context.CollectedBeers.AsNoTracking().Where(collected => collected.MemberId == member);
        var beers = await mine
            .OrderByDescending(collected => collected.AddedAt)
            .Join(context.Beers, collected => collected.BeerId, beer => beer.Id, (collected, beer) => new { collected, beer })
            .ToListAsync(cancellationToken);
        var volumes = await mine
            .SelectMany(collected => collected.Formats)
            .Join(context.BeerCodes, format => format.Code, code => code.Gtin, (_, code) => new { code.Gtin, code.VolumeCentiliters })
            .Distinct()
            .ToDictionaryAsync(code => code.Gtin, code => code.VolumeCentiliters, cancellationToken);

        return new OwnedBeers([.. beers.Select(owned => new OwnedBeer(
            owned.beer,
            owned.collected.AddedAt,
            owned.collected.Rating,
            owned.collected.IsLiked,
            [.. owned.collected.Formats
                .OrderBy(format => format.AddedAt)
                .Select(format => new OwnedFormat(format.Format, volumes[format.Code], format.AddedAt))]))]);
    }
}
