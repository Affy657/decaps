using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfAdditionStore(DecapsDbContext context, TimeProvider time) : IAdditionStore
{
    public Task<bool> IsBlockedAsync(MemberId member, CancellationToken cancellationToken) =>
        context.IsBlockedAsync(member, time.GetUtcNow(), cancellationToken);

    public async Task<bool> HasAddedCodeAsync(MemberId member, CancellationToken cancellationToken) =>
        await context.Additions.AnyAsync(
            addition => addition.MemberId == member && (!addition.IsPhoto || addition.TypedName != null),
            cancellationToken)
        || await context.ExtraAdditions.AnyAsync(addition => addition.MemberId == member, cancellationToken);

    public Task<int> CountSinceAsync(MemberId member, DateTimeOffset since, CancellationToken cancellationToken) =>
        context.CountAdditionsAsync(member, since, cancellationToken);

    public Task AnnouncePhotoAsync(PhotoName photo, DateTimeOffset now, CancellationToken cancellationToken)
    {
        context.ProfilePhotos.Add(ProfilePhoto.Announce(photo, now));
        return context.SaveChangesAsync(cancellationToken);
    }

    public Task<AdditionOutcome> AddUnlessTooManyAsync(
        Addition addition,
        BeerCode? code,
        Beer? newBeer,
        AdditionLimit limit,
        CancellationToken cancellationToken) =>
        context.AddUnlessTooManyAsync(
            new SentAddition(
                code?.Gtin,
                context.Additions.Where(saved => saved.Id == addition.Id),
                code is null ? null : context.ExtraCodes.Where(known => known.Gtin == code.Gtin),
                [addition.Photo, addition.BackPhoto],
                [.. new object?[] { newBeer, code, addition }.OfType<object>()]),
            limit,
            cancellationToken);

    public Task<AdditionOutcome> AddFoundAsync(
        Addition found,
        AdditionLimit limit,
        CancellationToken cancellationToken) =>
        context.AddUnlessTooManyAsync(
            new SentAddition(
                found.Gtin,
                context.Additions.Where(saved => saved.Id == found.Id),
                context.Beers.Where(beer => beer.Id == found.BeerId
                    && !context.BeersToFind().Any(toFind => toFind.Id == beer.Id)),
                [found.Photo, found.BackPhoto],
                [found])
            {
                Alongside = cancelled => ReplaceFormatAsync(found, cancelled),
            },
            limit,
            cancellationToken);

    private Task<int> ReplaceFormatAsync(Addition found, CancellationToken cancellationToken) =>
        context.BeerCodes
            .Where(code => code.Gtin == found.Gtin && !code.IsPack)
            .ExecuteUpdateAsync(
                code => code
                    .SetProperty(
                        known => known.VolumeCentiliters,
                        known => known.Format == found.Format ? known.VolumeCentiliters : null)
                    .SetProperty(known => known.Format, found.Format)
                    .SetProperty(known => known.FormatPickedBy, found.MemberId),
                cancellationToken);

    public Task<PhotoName?> FindPhotoToKeepAsync(MemberId member, BeerId beer, BeerFormat format, CancellationToken cancellationToken) =>
        FindLastAsync(SentBy(member, beer, format).Where(sent => !sent.Addition.IsPhotoToRetake), cancellationToken);

    public Task<PhotoName?> FindPhotoAsync(MemberId member, BeerId beer, BeerFormat format, CancellationToken cancellationToken) =>
        FindLastAsync(SentBy(member, beer, format), cancellationToken);

    private static Task<PhotoName?> FindLastAsync(
        IQueryable<SentPhotoQuery.SentAddition> sent,
        CancellationToken cancellationToken) =>
        sent.OrderByDescending(photo => photo.Addition.AddedAt)
            .Select(photo => photo.Addition.Photo)
            .FirstOrDefaultAsync(cancellationToken);

    private IQueryable<SentPhotoQuery.SentAddition> SentBy(MemberId member, BeerId beer, BeerFormat format) =>
        context.SentPhotos().Where(sent =>
            sent.Addition.MemberId == member && sent.Addition.BeerId == beer && sent.Format == format);
}
