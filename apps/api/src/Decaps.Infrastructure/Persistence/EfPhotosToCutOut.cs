using Decaps.Application.CutOuts;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfPhotosToCutOut(DecapsDbContext context) : IPhotosToCutOut
{
    public async Task<IReadOnlyList<PhotoToCutOut>> ReadAsync(int limit, CancellationToken cancellationToken) =>
    [
        .. (await ReadBeersAsync(context.SentPhotos(), limit, cancellationToken))
            .Concat(await ReadExtrasAsync(context.ExtraAdditions, limit, cancellationToken))
            .OrderBy(photo => photo.AddedAt)
            .Take(limit),
    ];

    public async Task<PhotoToCutOut?> FindAsync(Guid addition, CancellationToken cancellationToken)
    {
        var beer = new AdditionId(addition);
        var extra = new ExtraAdditionId(addition);
        return (await ReadBeersAsync(context.SentPhotos().Where(sent => sent.Addition.Id == beer), 1, cancellationToken))
            .Concat(await ReadExtrasAsync(context.ExtraAdditions.Where(sent => sent.Id == extra), 1, cancellationToken))
            .SingleOrDefault();
    }

    private async Task<IEnumerable<PhotoToCutOut>> ReadBeersAsync(
        IQueryable<SentPhotoQuery.SentAddition> sent,
        int limit,
        CancellationToken cancellationToken) =>
        (await sent
            .Where(photo => !photo.Addition.IsPhotoToRetake
                && (photo.Addition.Status == ReviewStatus.Approved || photo.Addition.IsPhoto))
            .Join(
                context.Beers,
                photo => photo.Addition.BeerId,
                beer => (BeerId?)beer.Id,
                (photo, beer) => new
                {
                    photo.Addition,
                    photo.Format,
                    Beer = beer,
                    ReplacesPhoto = beer.Photos.Any(shown => shown.Format == photo.Format),
                })
            .Where(photo => !photo.ReplacesPhoto
                || (photo.Addition.IsPhoto && photo.Addition.Status == ReviewStatus.ToCheck))
            .Where(photo => !context.NewBeersToCheck().Any(waiting => waiting.BeerId == photo.Beer.Id))
            .OrderBy(photo => photo.Addition.AddedAt)
            .Take(limit)
            .Select(photo => new { photo.Addition, photo.Format, photo.Beer.Id, photo.Beer.Name, photo.ReplacesPhoto })
            .AsNoTracking()
            .ToListAsync(cancellationToken))
        .Select(photo => new PhotoToCutOut(
            photo.Addition.Id.Value,
            new PhotographedEntry.OfBeer(photo.Id),
            photo.Name,
            photo.Format,
            photo.Addition.Photo.GetValueOrDefault(),
            photo.Addition.Gtin,
            photo.Addition.AddedAt,
            photo.Addition.Status == ReviewStatus.ToCheck,
            photo.Addition.BringsCode,
            photo.ReplacesPhoto));

    private async Task<IEnumerable<PhotoToCutOut>> ReadExtrasAsync(
        IQueryable<ExtraAddition> sent,
        int limit,
        CancellationToken cancellationToken) =>
        (await sent
            .Where(addition => addition.Photo != null && addition.Status == ReviewStatus.Approved)
            .Join(
                context.Extras.Where(extra => extra.Photo == null),
                addition => addition.ExtraId,
                extra => (ExtraId?)extra.Id,
                (addition, extra) => new { Addition = addition, Extra = extra })
            .OrderBy(photo => photo.Addition.AddedAt)
            .Take(limit)
            .AsNoTracking()
            .ToListAsync(cancellationToken))
        .Select(photo => new PhotoToCutOut(
            photo.Addition.Id.Value,
            new PhotographedEntry.OfExtra(photo.Extra.Id),
            photo.Extra.Name.Value,
            photo.Extra.Format,
            photo.Addition.Photo.GetValueOrDefault(),
            photo.Addition.Gtin,
            photo.Addition.AddedAt));
}
