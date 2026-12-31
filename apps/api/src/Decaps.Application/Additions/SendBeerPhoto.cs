using Decaps.Application.Collections;
using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public sealed class SendBeerPhoto(
    ICollectionStore collections,
    IAdditionStore additions,
    IPhotoStore photos,
    TimeProvider time)
{
    public async Task<PhotoResult> ExecuteAsync(
        MemberId member,
        BeerId beer,
        BeerFormat format,
        Photo photo,
        CancellationToken cancellationToken)
    {
        var collected = await collections.FindAsync(member, beer, cancellationToken);
        if (collected?.Formats.FirstOrDefault(owned => owned.Format == format) is not { } photographed)
        {
            return PhotoResult.NotOwned;
        }

        if (await additions.IsBlockedAsync(member, cancellationToken))
        {
            return PhotoResult.Blocked;
        }

        if (await IsSentTwiceAsync(member, beer, format, photo, cancellationToken))
        {
            return PhotoResult.Sent;
        }

        var limit = AdditionLimit.Of(member, time.GetUtcNow());
        if (await additions.CountSinceAsync(limit.Member, limit.Since, cancellationToken) >= limit.Count)
        {
            return PhotoResult.TooMany;
        }

        return await SaveToTheEndAsync(member, beer, photographed, photo, limit);
    }

    private async Task<bool> IsSentTwiceAsync(
        MemberId member,
        BeerId beer,
        BeerFormat format,
        Photo photo,
        CancellationToken cancellationToken) =>
        await additions.FindPhotoToKeepAsync(member, beer, format, cancellationToken) is { } last
        && await photos.ReadAsync(last, cancellationToken) is { } kept
        && kept.Content.Span.SequenceEqual(photo.Content.Span);

    private async Task<PhotoResult> SaveToTheEndAsync(
        MemberId member,
        BeerId beer,
        CollectedFormat photographed,
        Photo photo,
        AdditionLimit limit)
    {
        var name = PhotoName.Generate();
        await additions.AnnouncePhotoAsync(name, time.GetUtcNow(), CancellationToken.None);
        await photos.SaveAsync(name, photo, CancellationToken.None);
        var submission = new Submission(member, photographed.Code, photographed.Format, name, time.GetUtcNow());
        var outcome = await additions.AddUnlessTooManyAsync(
            Addition.OfPhoto(submission, beer),
            code: null,
            newBeer: null,
            limit,
            CancellationToken.None);
        if (outcome == AdditionOutcome.Added)
        {
            return PhotoResult.Sent;
        }

        await photos.EraseAsync(name, CancellationToken.None);
        return PhotoResult.TooMany;
    }
}
