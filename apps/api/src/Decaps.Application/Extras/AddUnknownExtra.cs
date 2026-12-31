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
        var known = await extras.FindByCodeAsync(sent.Member, sent.Code, cancellationToken);
        if (known is null or { IsToFind: true }
            && await RefuseOrAddAsync(sent, known?.Extra, cancellationToken) is { } refusal)
        {
            return refusal;
        }

        return await KeepAsync(sent, cancellationToken) is { } added
            ? new ExtraAdditionResult.Added(added)
            : new ExtraAdditionResult.CodeOfABeer();
    }

    private async Task<ExtraAdditionResult?> RefuseOrAddAsync(
        UnknownExtra sent,
        Extra? writtenAhead,
        CancellationToken cancellationToken)
    {
        if (await additions.IsBlockedAsync(sent.Member, cancellationToken))
        {
            return new ExtraAdditionResult.Blocked();
        }

        var limit = AdditionLimit.Of(sent.Member, time.GetUtcNow());
        return await additions.CountSinceAsync(limit.Member, limit.Since, cancellationToken) >= limit.Count
            || await SaveToTheEndAsync(sent, writtenAhead, limit) == AdditionOutcome.TooMany
                ? new ExtraAdditionResult.TooManyAdditions()
                : null;
    }

    private async Task<AdditionOutcome> SaveToTheEndAsync(UnknownExtra sent, Extra? writtenAhead, AdditionLimit limit)
    {
        var now = time.GetUtcNow();
        var photo = PhotoName.Generate();
        await additions.AnnouncePhotoAsync(photo, now, CancellationToken.None);
        await photos.SaveAsync(photo, sent.Photo, CancellationToken.None);
        var (name, format) = sent.Label;
        var submission = new Submission(sent.Member, sent.Code, format, photo, now);
        var outcome = writtenAhead is null
            ? await AddAsync(Extra.Describe(new ExtraId(Guid.CreateVersion7(now)), name, format))
            : await extraAdditions.AddFoundAsync(
                ExtraAddition.Of(submission, writtenAhead.Id, name),
                format,
                limit,
                CancellationToken.None);
        if (outcome != AdditionOutcome.Added)
        {
            await photos.EraseAsync(photo, CancellationToken.None);
        }

        return outcome;

        Task<AdditionOutcome> AddAsync(Extra extra) => extraAdditions.AddUnlessTooManyAsync(
            ExtraAddition.Of(submission, extra.Id, name),
            extra,
            limit,
            CancellationToken.None);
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
