using Decaps.Application.Additions;
using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Extras;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public sealed class AddUnknownExtra(
    IExtraStore extras,
    IExtraAdditions extraAdditions,
    IAdditionStore additions,
    IPhotoStore photos,
    TimeProvider time)
{
    public async Task<ExtraAdditionResult> ExecuteAsync(UnknownExtra sent, CancellationToken cancellationToken)
    {
        if (await extras.FindByCodeAsync(sent.Member, sent.Code, cancellationToken) is null
            && await RefuseOrAddAsync(sent, cancellationToken) is { } refusal)
        {
            return refusal;
        }

        return await KeepAsync(sent, cancellationToken) is { } added
            ? new ExtraAdditionResult.Added(added)
            : new ExtraAdditionResult.CodeOfABeer();
    }

    private async Task<ExtraAdditionResult?> RefuseOrAddAsync(UnknownExtra sent, CancellationToken cancellationToken)
    {
        if (await additions.IsBlockedAsync(sent.Member, cancellationToken))
        {
            return new ExtraAdditionResult.Blocked();
        }

        var limit = AdditionLimit.Of(sent.Member, time.GetUtcNow());
        return await additions.CountSinceAsync(limit.Member, limit.Since, cancellationToken) >= limit.Count
            || await SaveToTheEndAsync(sent, limit) == AdditionOutcome.TooMany
                ? new ExtraAdditionResult.TooManyAdditions()
                : null;
    }

    private async Task<AdditionOutcome> SaveToTheEndAsync(UnknownExtra sent, AdditionLimit limit)
    {
        var now = time.GetUtcNow();
        var photo = PhotoName.Generate();
        await additions.AnnouncePhotoAsync(photo, now, CancellationToken.None);
        await photos.SaveAsync(photo, sent.Photo, CancellationToken.None);
        var (name, format) = sent.Label;
        var extra = Extra.Describe(new ExtraId(Guid.CreateVersion7(now)), name, format);
        var submission = new Submission(sent.Member, sent.Code, format, photo, now);
        var outcome = await extraAdditions.AddUnlessTooManyAsync(
            ExtraAddition.Of(submission, extra.Id, name),
            extra,
            limit,
            CancellationToken.None);
        if (outcome != AdditionOutcome.Added)
        {
            await photos.EraseAsync(photo, CancellationToken.None);
        }

        return outcome;
    }

    private async Task<ScannedExtra?> KeepAsync(UnknownExtra sent, CancellationToken cancellationToken)
    {
        var found = await extras.FindByCodeAsync(sent.Member, sent.Code, cancellationToken);
        if (found is null or { Collected: not null })
        {
            return found;
        }

        var collected = CollectedExtra.Add(sent.Member, found.Extra.Id, default, time.GetUtcNow());
        return await extras.SaveAsync(collected, cancellationToken) ? found with { Collected = collected } : null;
    }
}
