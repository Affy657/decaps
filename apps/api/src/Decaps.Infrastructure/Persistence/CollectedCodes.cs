using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class CollectedCodes
{
    public static Task<List<CollectedBeer>> ReadFilledByAsync(
        this DecapsDbContext context,
        Gtin code,
        MemberId member,
        CancellationToken cancellationToken) =>
        context.CollectedBeers
            .Where(collected => collected.MemberId == member
                && collected.Formats.Any(format => format.Code == code && format.RemovedAt == null))
            .ToListAsync(cancellationToken);

    public static async Task MoveCodeAsync(
        this DecapsDbContext context,
        IReadOnlyList<CollectedBeer> filled,
        Gtin code,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        foreach (var source in filled.Where(candidate => candidate.BeerId != beer))
        {
            var moved = source.TakeOut(code);
            context.MarkChanged(source);
            if (await context.FindCollectedAsync(source.MemberId, beer, cancellationToken) is { } target)
            {
                target.Join(moved);
                context.MarkChanged(target);
            }
            else
            {
                context.Add(moved.MoveTo(beer));
            }
        }
    }

    public static async Task CorrectFormatAsync(
        this DecapsDbContext context,
        BeerCode code,
        BeerFormat right,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        if (code.Format is not { } wrong || wrong == right)
        {
            return;
        }

        var filled = await context.CollectedBeers
            .Where(collected => collected.Formats.Any(format =>
                format.Code == code.Gtin && (format.Format == wrong || format.RemovedAt != null)))
            .ToListAsync(cancellationToken);
        foreach (var collected in filled)
        {
            collected.CorrectFormat(code.Gtin, wrong, right, at);
            context.MarkChanged(collected);
        }
    }

    public static async Task MovePhotoAsync(
        this DecapsDbContext context,
        BeerCode code,
        BeerFormat right,
        CancellationToken cancellationToken)
    {
        if (code.Format is { } wrong
            && !await context.BeerCodes.AnyAsync(
                other => other.BeerId == code.BeerId && other.Gtin != code.Gtin && other.Format == wrong,
                cancellationToken))
        {
            var beer = await context.Beers.SingleOrDefaultAsync(known => known.Id == code.BeerId, cancellationToken);
            beer?.MovePhoto(wrong, right);
        }
    }

    public static async Task CollectAsync(
        this DecapsDbContext context,
        MemberId member,
        BeerId beer,
        BeerScan scan,
        CancellationToken cancellationToken)
    {
        if (await context.FindCollectedAsync(member, beer, cancellationToken) is not { } collected)
        {
            context.Add(CollectedBeer.Uncap(member, beer, scan));
        }
        else if (collected.Add(scan))
        {
            context.MarkChanged(collected);
        }
    }

    private static async Task<CollectedBeer?> FindCollectedAsync(
        this DecapsDbContext context,
        MemberId member,
        BeerId beer,
        CancellationToken cancellationToken) =>
        context.CollectedBeers.Local.SingleOrDefault(collected => collected.MemberId == member && collected.BeerId == beer)
        ?? await context.CollectedBeers.SingleOrDefaultAsync(
            collected => collected.MemberId == member && collected.BeerId == beer,
            cancellationToken);
}
