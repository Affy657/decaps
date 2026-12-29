using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCodeEditor(DecapsDbContext context, TimeProvider time) : ICodeEditor
{
    public Task<CatalogChange> ReplaceAsync(Gtin misread, Gtin right, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var known = await FindAsync(right, cancellationToken);
                if (await FindAsync(misread, cancellationToken) is not { } replaced)
                {
                    return known is null ? CatalogChange.NotFound : CatalogChange.Done;
                }

                if (await RefusalAsync(replaced, right, known, cancellationToken) is { } refusal)
                {
                    return refusal;
                }

                if (known is null)
                {
                    context.Add(replaced.WithGtin(right));
                    await CorrectClaimsAsync(misread, right, cancellationToken);
                    context.Remove(replaced);
                }
                else
                {
                    await JoinAsync(replaced, known, cancellationToken);
                }

                await CorrectCollectionsAsync(misread, right, cancellationToken);
                await CorrectAdditionsAsync(misread, right, known is not null, cancellationToken);
                return CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> MoveAsync(Gtin code, BeerId beer, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (await FindAsync(code, cancellationToken) is not { } moved
                    || !await ExistsAsync(beer, cancellationToken))
                {
                    return CatalogChange.NotFound;
                }

                if (await context.IsToCheckAsync(beer, cancellationToken))
                {
                    return CatalogChange.BeerToCheck;
                }

                await MoveAsync(moved, beer, cancellationToken);
                return CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> MoveToNewBeerAsync(Gtin code, Beer beer, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (await FindAsync(code, cancellationToken) is not { } moved)
                {
                    return CatalogChange.NotFound;
                }

                if (await ExistsAsync(beer.Id, cancellationToken))
                {
                    return moved.BeerId == beer.Id ? CatalogChange.Done : CatalogChange.CodeTaken;
                }

                context.Add(beer);
                await MoveAsync(moved, beer.Id, cancellationToken);
                return CatalogChange.Done;
            },
            cancellationToken);

    private Task<BeerCode?> FindAsync(Gtin gtin, CancellationToken cancellationToken) =>
        context.BeerCodes.SingleOrDefaultAsync(code => code.Gtin == gtin, cancellationToken);

    private Task<bool> ExistsAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.Beers.AnyAsync(known => known.Id == beer, cancellationToken);

    private async Task<CatalogChange?> RefusalAsync(
        BeerCode replaced,
        Gtin right,
        BeerCode? known,
        CancellationToken cancellationToken)
    {
        if (known is null)
        {
            var isExtra = await context.ExtraCodes.AnyAsync(code => code.Gtin == right, cancellationToken);
            return isExtra ? CatalogChange.CodeTaken : null;
        }

        if (known.IsPack != replaced.IsPack || known.BeerId != replaced.BeerId)
        {
            return CatalogChange.CodeTaken;
        }

        return await ApprovesTooEarlyAsync(replaced, cancellationToken) ? CatalogChange.BeerToCheck : null;
    }

    private async Task<bool> ApprovesTooEarlyAsync(BeerCode misread, CancellationToken cancellationToken) =>
        misread.BeerId is { } beer
        && await context.IsToCheckAsync(beer, cancellationToken)
        && await context.Additions.AnyAsync(
            addition => addition.Gtin == misread.Gtin
                && addition.Name == null
                && !addition.IsPhoto
                && addition.Status == ReviewStatus.ToCheck,
            cancellationToken);

    private async Task JoinAsync(BeerCode misread, BeerCode right, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        if (right.Format is { } format)
        {
            await context.CorrectFormatAsync(misread, format, now, cancellationToken);
            await context.MovePhotoAsync(misread, format, cancellationToken);
        }

        await context.DeleteCodesAsync([misread], now, cancellationToken);
    }

    private async Task CorrectCollectionsAsync(Gtin misread, Gtin right, CancellationToken cancellationToken)
    {
        var filled = await context.CollectedBeers
            .Where(collected => collected.Formats.Any(format => format.Code == misread))
            .ToListAsync(cancellationToken);
        foreach (var collected in filled)
        {
            collected.CorrectCode(misread, right);
            context.MarkChanged(collected);
        }
    }

    private async Task CorrectAdditionsAsync(
        Gtin misread,
        Gtin right,
        bool wasKnown,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var additions = await context.Additions
            .Where(addition => addition.Gtin == misread)
            .ToListAsync(cancellationToken);
        additions.ForEach(addition => addition.CorrectCode(right));
        if (wasKnown)
        {
            additions
                .FindAll(addition => addition is { Kind: AdditionKind.NewCode, Status: ReviewStatus.ToCheck })
                .ForEach(addition => addition.Approve(now));
        }
    }

    private async Task CorrectClaimsAsync(Gtin misread, Gtin right, CancellationToken cancellationToken)
    {
        var claims = await context.CodeClaims
            .Where(claim => claim.Gtin == misread && claim.Status == ReviewStatus.ToCheck)
            .ToListAsync(cancellationToken);
        claims.ForEach(claim => claim.CorrectCode(right));
    }

    private async Task MoveAsync(BeerCode code, BeerId beer, CancellationToken cancellationToken)
    {
        var filled = await context.CollectedBeers
            .Where(collected => collected.BeerId == code.BeerId
                && collected.Formats.Any(format => format.Code == code.Gtin && format.RemovedAt == null))
            .ToListAsync(cancellationToken);
        var isNeverSeen = !await context.CollectedBeers.AnyAsync(collected => collected.BeerId == beer, cancellationToken);
        await context.MoveCodeAsync(filled, code.Gtin, beer, cancellationToken);
        if (isNeverSeen)
        {
            context.CollectedBeers.Local
                .Where(collected => collected.BeerId == beer)
                .MinBy(collected => collected.AddedAt)
                ?.Discover();
        }

        await SettleClaimsAsync(code.Gtin, beer, cancellationToken);
        var additions = await context.Additions
            .Where(addition => addition.Gtin == code.Gtin && addition.BeerId == code.BeerId && addition.Name == null)
            .ToListAsync(cancellationToken);
        additions.ForEach(addition => addition.FollowTo(beer, time.GetUtcNow()));
        context.Entry(code).Property(stored => stored.BeerId).CurrentValue = beer;
    }

    private async Task SettleClaimsAsync(Gtin code, BeerId beer, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var settled = await context.CodeClaims
            .Where(claim => claim.Gtin == code
                && claim.Status == ReviewStatus.ToCheck
                && (claim.BeerId == beer || claim.BeerId == null))
            .ToListAsync(cancellationToken);
        settled.ForEach(claim => claim.Approve(now));
    }
}
