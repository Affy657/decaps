using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfExtraStore(DecapsDbContext context) : IExtraStore
{
    public Task<ScannedExtra?> FindByCodeAsync(MemberId member, Gtin code, CancellationToken cancellationToken) =>
        context.ExtraCodes
            .Where(known => known.Gtin == code)
            .Join(context.Extras, known => known.ExtraId, extra => extra.Id, (_, extra) => extra)
            .AsNoTracking()
            .Select(extra => new ScannedExtra(
                extra,
                context.CollectedExtras
                    .FirstOrDefault(collected => collected.MemberId == member && collected.ExtraId == extra.Id),
                context.ExtraPhotosOf(member)
                    .Where(addition => addition.ExtraId == extra.Id)
                    .Select(addition => addition.Photo)
                    .FirstOrDefault(),
                context.ExtrasToFind().Any(toFind => toFind.Id == extra.Id)))
            .SingleOrDefaultAsync(cancellationToken);

    public Task<bool> HasAsync(ExtraId extra, CancellationToken cancellationToken) =>
        context.Extras.AnyAsync(known => known.Id == extra, cancellationToken);

    public async Task<IReadOnlyList<OwnedExtra>> ReadOwnedAsync(MemberId member, CancellationToken cancellationToken) =>
        await context.CollectedExtras
            .Where(collected => collected.MemberId == member)
            .OrderByDescending(collected => collected.AddedAt)
            .Join(
                context.Extras,
                collected => collected.ExtraId,
                extra => extra.Id,
                (collected, extra) => new OwnedExtra(
                    extra,
                    collected,
                    context.ExtraPhotosOf(member)
                        .Where(addition => addition.ExtraId == extra.Id)
                        .Select(addition => addition.Photo)
                        .FirstOrDefault()))
            .AsNoTracking()
            .ToListAsync(cancellationToken);

    public async Task<bool> SaveAsync(CollectedExtra collected, CancellationToken cancellationToken) =>
        await context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO collection_extras (member_id, extra_id, added_at, rating, is_liked)
            SELECT
                {collected.MemberId.Value},
                extras.id,
                {collected.AddedAt},
                {collected.Rating?.Stars}::numeric,
                {collected.IsLiked}
            FROM extras
            WHERE extras.id = {collected.ExtraId.Value}
            FOR KEY SHARE
            ON CONFLICT (member_id, extra_id) DO UPDATE SET rating = excluded.rating, is_liked = excluded.is_liked
            """,
            cancellationToken) > 0;

    public async Task<bool> RemoveAsync(MemberId member, ExtraId extra, CancellationToken cancellationToken) =>
        await context.CollectedExtras
            .Where(collected => collected.MemberId == member && collected.ExtraId == extra)
            .ExecuteDeleteAsync(cancellationToken) > 0;
}
