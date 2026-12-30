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
        await context.Additions.AnyAsync(addition => addition.MemberId == member && !addition.IsPhoto, cancellationToken)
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
                addition.Photo,
                [.. new object?[] { newBeer, code, addition }.OfType<object>()]),
            limit,
            cancellationToken);

    public Task<PhotoName?> FindPhotoAsync(MemberId member, BeerId beer, BeerFormat format, CancellationToken cancellationToken) =>
        context.SentPhotos()
            .Where(sent => sent.Addition.MemberId == member && sent.Addition.BeerId == beer && sent.Format == format)
            .OrderByDescending(sent => sent.Addition.AddedAt)
            .Select(sent => sent.Addition.Photo)
            .FirstOrDefaultAsync(cancellationToken);
}
