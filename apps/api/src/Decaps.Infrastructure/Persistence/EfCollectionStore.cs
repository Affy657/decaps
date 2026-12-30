using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCollectionStore(DecapsDbContext context, TimeProvider time) : ICollectionStore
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

    public async Task<bool> IsNeverSeenAsync(BeerId beer, MemberId member, CancellationToken cancellationToken) =>
        !await context.CollectedBeers.AnyAsync(
            collected => collected.BeerId == beer
                && collected.MemberId != member
                && collected.Formats.Any(format => format.RemovedAt == null),
            cancellationToken)
        && !await context.Additions.AnyAsync(
            addition => addition.BeerId == beer && addition.Name != null,
            cancellationToken);

    public Task<bool> TrySaveAsync(CollectedBeer collected, CancellationToken cancellationToken) =>
        TrySaveAsync(collected, cancelled => LockAsync(collected, cancelled), cancellationToken);

    public Task<bool> TrySaveScanAsync(CollectedBeer collected, DateTimeOffset now, CancellationToken cancellationToken) =>
        TrySaveAsync(
            collected,
            async cancelled =>
            {
                await context.LockAsync(collected.MemberId, cancelled);
                await LockAsync(collected, cancelled);
                return await ReadWaitAsync(collected.MemberId, now, cancelled) <= TimeSpan.Zero;
            },
            cancellationToken);

    public async Task<TimeSpan> ReadWaitAsync(MemberId member, DateTimeOffset now, CancellationToken cancellationToken) =>
        ScanLimits.WaitAfter(
            await context.CollectedBeers
                .Where(collected => collected.MemberId == member)
                .SelectMany(collected => collected.Formats)
                .Select(format => format.AddedAt)
                .ToListAsync(cancellationToken),
            now);

    public async Task<OwnedBeers> ReadAsync(MemberId member, CancellationToken cancellationToken)
    {
        var beers = await context.CollectedBeers
            .AsNoTracking()
            .Where(collected => collected.MemberId == member && collected.Formats.Any(format => format.RemovedAt == null))
            .OrderByDescending(collected => collected.AddedAt)
            .Join(context.Beers, collected => collected.BeerId, beer => beer.Id, (collected, beer) => new { collected, beer })
            .ToListAsync(cancellationToken);
        var scanned = beers.SelectMany(owned => owned.collected.Formats).Select(format => format.Code).ToHashSet();
        var codes = await context.BeerCodes
            .AsNoTracking()
            .Where(code => scanned.Contains(code.Gtin))
            .ToDictionaryAsync(code => code.Gtin, cancellationToken);

        var catalogFormats = await ReadCatalogFormatsAsync(
            [.. beers.Select(owned => (BeerId?)owned.beer.Id)],
            cancellationToken);

        var withoutPhoto = beers
            .Where(owned => owned.collected.Formats.Any(format => owned.beer.PhotoOf(format.Format) is null))
            .Select(owned => (BeerId?)owned.beer.Id)
            .ToList();
        var sent = (await context.SentPhotos()
            .Where(photo => withoutPhoto.Contains(photo.Addition.BeerId))
            .OrderByDescending(photo => photo.Addition.AddedAt)
            .Select(photo => new { photo.Addition.BeerId, photo.Addition.MemberId, photo.Addition.Photo, photo.Format })
            .ToListAsync(cancellationToken))
            .ToLookup(photo => photo.BeerId, photo => (photo.Format, photo.MemberId == member ? photo.Photo : null));

        var incomplete = beers.Where(owned => owned.beer.MissingFields.Any()).Select(owned => (BeerId?)owned.beer.Id).ToList();
        var sentFields = (await context.ChangeRequests
            .AsNoTracking()
            .Where(request => request.Status == ReviewStatus.ToCheck && incomplete.Contains(request.BeerId))
            .ToListAsync(cancellationToken))
            .SelectMany(request => request.Corrections.All, (request, correction) => (request.BeerId, correction.Field))
            .ToLookup(sentField => sentField.BeerId, sentField => sentField.Field);

        var help = await context.ReadHelpAsync(member, cancellationToken);
        var isBlocked = await context.IsBlockedAsync(member, time.GetUtcNow(), cancellationToken);

        return new OwnedBeers([.. beers.Select(owned => OwnedBeer.From(
            owned.beer,
            owned.collected,
            SentPhotosOf(sent[owned.beer.Id]),
            sentFields[owned.beer.Id].ToHashSet(),
            isBlocked,
            codes,
            catalogFormats[owned.beer.Id]))], help, isBlocked);
    }

    private async Task<ILookup<BeerId?, BeerFormat>> ReadCatalogFormatsAsync(
        IReadOnlyList<BeerId?> beers,
        CancellationToken cancellationToken) =>
        (await context.BeerCodes
            .Where(code => beers.Contains(code.BeerId) && code.Format != null)
            .Where(code => !context.Additions.Any(addition =>
                addition.Gtin == code.Gtin && addition.Status == ReviewStatus.ToCheck))
            .Select(code => new { code.BeerId, code.Format })
            .Distinct()
            .ToListAsync(cancellationToken))
            .ToLookup(known => known.BeerId, known => known.Format.GetValueOrDefault());

    private static Dictionary<BeerFormat, SentPhoto> SentPhotosOf(
        IEnumerable<(BeerFormat Format, PhotoName? Own)> newestFirst) =>
        newestFirst.GroupBy(sent => sent.Format, sent => sent.Own).ToDictionary(
            sent => sent.Key,
            sent => new SentPhoto(sent.FirstOrDefault(own => own is not null)));

    private async Task<bool> TrySaveAsync(
        CollectedBeer collected,
        Func<CancellationToken, Task<bool>> isAllowed,
        CancellationToken cancellationToken)
    {
        if (context.Entry(collected).State == EntityState.Detached)
        {
            context.Add(collected);
        }

        context.MarkChanged(collected);
        var isDiscovered = collected.IsDiscovery && IsAdded(collected);
        var isSaved = await context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                if (!await isAllowed(cancelled) || (isDiscovered && !await IsStillNeverSeenAsync(collected, cancelled)))
                {
                    context.ChangeTracker.Clear();
                    return false;
                }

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

    private bool IsAdded(CollectedBeer collected)
    {
        var entry = context.Entry(collected);
        return entry.State == EntityState.Added || entry.Property(beer => beer.ScanId).IsModified;
    }

    private async Task<bool> IsStillNeverSeenAsync(CollectedBeer collected, CancellationToken cancellationToken)
    {
        await context.LockAsync(collected.BeerId, cancellationToken);
        return await IsNeverSeenAsync(collected.BeerId, collected.MemberId, cancellationToken);
    }

    private async Task<bool> LockAsync(CollectedBeer collected, CancellationToken cancellationToken)
    {
        await context.Database.ExecuteSqlAsync(
            $"""
            SELECT 1 FROM collection_beers
            WHERE member_id = {collected.MemberId.Value} AND beer_id = {collected.BeerId.Value}
            FOR UPDATE
            """,
            cancellationToken);
        return true;
    }
}
