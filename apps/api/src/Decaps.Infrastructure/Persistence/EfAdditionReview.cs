using Decaps.Application.Additions;
using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfAdditionReview(DecapsDbContext context, TimeProvider time) : IAdditionReview
{
    public async Task<IReadOnlyList<AdditionToCheck>> ReadQueueAsync(int limit, CancellationToken cancellationToken) =>
        await (
            from addition in context.Additions
            where addition.Status == ReviewStatus.ToCheck
            join beer in context.Beers on addition.BeerId equals (BeerId?)beer.Id
            join code in context.BeerCodes on addition.Gtin equals code.Gtin into codes
            from code in codes.DefaultIfEmpty()
            join member in context.Members on addition.MemberId equals (MemberId?)member.Id into members
            from member in members.DefaultIfEmpty()
            orderby addition.AddedAt, addition.Id
            select new AdditionToCheck(addition, beer, code, member))
            .AsNoTracking()
            .Take(limit)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlySet<BeerId>> ReadBeersToCheckAsync(CancellationToken cancellationToken) =>
        await context.NewBeersToCheck()
            .Join(context.Beers, addition => addition.BeerId, beer => (BeerId?)beer.Id, (addition, beer) => beer.Id)
            .ToHashSetAsync(cancellationToken);

    public Task<PhotoName?> FindPhotoAsync(AdditionId addition, CancellationToken cancellationToken) =>
        context.Additions
            .Where(candidate => candidate.Id == addition)
            .Select(candidate => candidate.Photo)
            .SingleOrDefaultAsync(cancellationToken);

    public Task<PhotoName?> FindBackPhotoAsync(AdditionId addition, CancellationToken cancellationToken) =>
        context.Additions
            .Where(candidate => candidate.Id == addition)
            .Select(candidate => candidate.BackPhoto)
            .SingleOrDefaultAsync(cancellationToken);

    public Task<Addition?> FindToCheckAsync(AdditionId addition, CancellationToken cancellationToken) =>
        context.Additions
            .AsNoTracking()
            .SingleOrDefaultAsync(
                candidate => candidate.Id == addition && candidate.Status == ReviewStatus.ToCheck,
                cancellationToken);

    public Task<CatalogChange> ApproveAsync(AdditionId addition, CancellationToken cancellationToken) =>
        ApproveAsync(addition, time.GetUtcNow(), cancellationToken);

    public Task<CatalogChange> ApproveAsync(
        AdditionId addition,
        DateTimeOffset at,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (await FindAsync(addition, cancellationToken) is not { } approved)
                {
                    return CatalogChange.NotFound;
                }

                if (approved.Kind != AdditionKind.NewBeer
                    && approved.BeerId is { } beer
                    && await context.IsToCheckAsync(beer, cancellationToken))
                {
                    return CatalogChange.BeerToCheck;
                }

                if (approved.BringsCode)
                {
                    await SettleFormatAsync(approved.Gtin, cancellationToken);
                }

                return CatalogChanges.AnswerOf(approved.Approve(at));
            },
            cancellationToken);

    public Task<CatalogChange> RejectAsync(AdditionId addition, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var now = time.GetUtcNow();
                if (await FindAsync(addition, cancellationToken) is not { } rejected)
                {
                    return CatalogChange.NotFound;
                }

                if (rejected is { Status: ReviewStatus.ToCheck, BeerId: { } beer })
                {
                    await TakeBackAsync(rejected, beer, now, cancellationToken);
                }

                return CatalogChanges.AnswerOf(rejected.Reject(now));
            },
            cancellationToken);

    public Task<CatalogChange> AskForOtherPhotosAsync(
        BeerId beer,
        BeerFormat format,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var poor = await context.SentPhotos()
                    .Where(sent => sent.Addition.BeerId == beer && sent.Format == format)
                    .Where(sent => sent.Addition.Status == ReviewStatus.ToCheck
                        || !context.Beers.Any(shown =>
                            shown.Id == beer && shown.Photos.Any(photo => photo.Format == format)))
                    .Select(sent => sent.Addition)
                    .ToListAsync(cancellationToken);
                var now = time.GetUtcNow();
                poor.ForEach(addition => addition.AskForAnotherPhoto(now));
                return poor.Count == 0 ? CatalogChange.NotFound : CatalogChange.Done;
            },
            cancellationToken);

    private Task TakeBackAsync(
        Addition rejected,
        BeerId beer,
        DateTimeOffset at,
        CancellationToken cancellationToken) => rejected.Kind switch
        {
            AdditionKind.NewBeer => context.DeleteBeerAsync(beer, at, cancellationToken),
            AdditionKind.NewCode => DeleteCodeAsync(rejected.Gtin, beer, cancellationToken),
            _ => Task.CompletedTask,
        };

    private async Task SettleFormatAsync(Gtin gtin, CancellationToken cancellationToken)
    {
        if (await context.BeerCodes.SingleOrDefaultAsync(code => code.Gtin == gtin, cancellationToken) is { } checkedCode)
        {
            context.Entry(checkedCode).Property(code => code.FormatPickedBy).CurrentValue = null;
        }
    }

    private Task<Addition?> FindAsync(AdditionId addition, CancellationToken cancellationToken) =>
        context.Additions.SingleOrDefaultAsync(candidate => candidate.Id == addition, cancellationToken);

    private async Task DeleteCodeAsync(Gtin gtin, BeerId beer, CancellationToken cancellationToken)
    {
        var codes = await context.BeerCodes
            .Where(code => code.Gtin == gtin && code.BeerId == beer)
            .ToListAsync(cancellationToken);
        await context.DeleteCodesAsync(codes, time.GetUtcNow(), cancellationToken);
        var scanned = await context.CollectedBeers
            .Where(collected => collected.BeerId == beer && collected.Formats.Any(format => format.Code == gtin))
            .ToListAsync(cancellationToken);
        foreach (var collected in scanned)
        {
            collected.Discard(gtin);
            context.MarkChanged(collected);
        }
    }
}
