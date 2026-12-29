using Decaps.Application.Beers;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCorrections(DecapsDbContext context, TimeProvider time) : ICorrections
{
    public Task<Beer?> FindClaimedBeerAsync(MemberId member, Gtin code, CancellationToken cancellationToken) =>
        context.CodeClaims
            .Where(claim => claim.MemberId == member && claim.Gtin == code && claim.Status == ReviewStatus.ToCheck)
            .Join(context.Beers, claim => claim.BeerId, beer => (BeerId?)beer.Id, (claim, beer) => beer)
            .AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);

    public Task<CatalogChange> ClaimAsync(
        MemberId member,
        Gtin code,
        RightBeer right,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var disputed = await context.BeerCodes.SingleOrDefaultAsync(
                    candidate => candidate.Gtin == code && !candidate.IsPack && candidate.BeerId != null,
                    cancellationToken);
                var open = await context.CodeClaims.SingleOrDefaultAsync(
                    claim => claim.MemberId == member && claim.Gtin == code && claim.Status == ReviewStatus.ToCheck,
                    cancellationToken);
                var filled = await context.ReadFilledByAsync(code, member, cancellationToken);
                if (disputed?.BeerId is not { } wrong
                    || (open is null && filled.Count == 0 && !await OwnsAsync(member, wrong, cancellationToken))
                    || !await CanChooseAsync(member, right, cancellationToken))
                {
                    return CatalogChange.NotFound;
                }

                var now = time.GetUtcNow();
                WriteClaim(open, CodeClaim.Open(member, code, right, now), isTakenBack: right == new RightBeer.Known(wrong));
                if (right is RightBeer.Known { Beer: var beer })
                {
                    await context.MoveCodeAsync(filled, code, beer, cancellationToken);
                    if (filled.Count == 0 && open is null && beer != wrong && disputed.Format is { } format)
                    {
                        var scan = new BeerScan(new ScanId(Guid.CreateVersion7(now)), code, format, now);
                        await context.CollectAsync(member, beer, scan, cancellationToken);
                    }
                }

                return CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> CorrectFormatAsync(
        MemberId member,
        Gtin code,
        BeerFormat right,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var stored = await context.BeerCodes.SingleOrDefaultAsync(
                    candidate => candidate.Gtin == code && candidate.FormatPickedBy == member,
                    cancellationToken);
                if (stored?.BeerId is not { } given)
                {
                    return CatalogChange.NotFound;
                }

                if (await context.IsBlockedAsync(member, time.GetUtcNow(), cancellationToken))
                {
                    return CatalogChange.Blocked;
                }

                var now = time.GetUtcNow();
                await context.CorrectFormatAsync(stored, right, now, cancellationToken);
                if (await context.ReadFilledByAsync(code, member, cancellationToken) is [])
                {
                    var claimed = await FindClaimedBeerAsync(member, code, cancellationToken);
                    var scan = new BeerScan(new ScanId(Guid.CreateVersion7(now)), code, right, now);
                    await context.CollectAsync(member, claimed?.Id ?? given, scan, cancellationToken);
                }

                context.Entry(stored).CurrentValues.SetValues(stored.WithFormatPickedBy(member, right));
                return CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> SuggestAsync(
        MemberId member,
        BeerId beer,
        BeerCorrections corrections,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (!await context.Beers.AnyAsync(candidate => candidate.Id == beer, cancellationToken))
                {
                    return CatalogChange.NotFound;
                }

                var now = time.GetUtcNow();
                var open = await context.ChangeRequests.SingleOrDefaultAsync(
                    request => request.MemberId == member
                        && request.BeerId == beer
                        && request.Status == ReviewStatus.ToCheck,
                    cancellationToken);
                if (open is not null)
                {
                    context.Remove(open);
                }

                var joined = open?.Corrections.Join(corrections) ?? corrections;
                context.Add(ChangeRequest.Open(member, beer, joined, now));
                return CatalogChange.Done;
            },
            cancellationToken);

    private Task<bool> OwnsAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        context.CollectedBeers.AnyAsync(
            collected => collected.MemberId == member
                && collected.BeerId == beer
                && collected.Formats.Any(format => format.RemovedAt == null),
            cancellationToken);

    private async Task<bool> CanChooseAsync(MemberId member, RightBeer right, CancellationToken cancellationToken) =>
        right is not RightBeer.Known { Beer: var beer }
        || (await context.Beers.AnyAsync(candidate => candidate.Id == beer, cancellationToken)
            && !await context.BeersHiddenFrom(member).AnyAsync(hidden => hidden.Id == beer, cancellationToken));

    private void WriteClaim(CodeClaim? open, CodeClaim latest, bool isTakenBack)
    {
        if (open is not null)
        {
            context.Remove(open);
        }

        if (!isTakenBack)
        {
            context.Add(latest);
        }
    }
}
