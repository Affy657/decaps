using System.Globalization;
using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Application.Photos;
using Decaps.Application.Reviews;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Additions;

public sealed class AddUnknownBeer(
    RecordScan recordScan,
    IBeerCatalog catalog,
    IAdditionStore additions,
    ICorrections corrections,
    IPhotoStore photos,
    TimeProvider time)
{
    public async Task<AdditionResult> ExecuteAsync(AdditionRequest request, CancellationToken cancellationToken)
    {
        var scan = new ScanRequest(request.Member, request.Scan, request.Code, request.Format);
        var known = await recordScan.ExecuteAsync(scan, cancellationToken);
        if (known is not ScanResult.UnknownCode { WrittenAhead: var writtenAhead })
        {
            return new AdditionResult.Scanned(known);
        }

        if (await additions.IsBlockedAsync(request.Member, cancellationToken))
        {
            return new AdditionResult.Blocked();
        }

        var chosen = await FindChosenAsync(request, cancellationToken);
        if (request.Beer is BeerChoice.Known && chosen is null)
        {
            return new AdditionResult.UnknownBeer();
        }

        var now = time.GetUtcNow();
        var limit = AdditionLimit.Of(request.Member, now);
        var outcome = await additions.CountSinceAsync(limit.Member, limit.Since, cancellationToken) >= limit.Count
            ? AdditionOutcome.TooMany
            : await SaveToTheEndAsync(request, EntryOf, limit, now);
        if (outcome == AdditionOutcome.TooMany)
        {
            return new AdditionResult.TooManyAdditions();
        }

        if (writtenAhead is not null && outcome == AdditionOutcome.Added)
        {
            await SuggestStrengthAsync(request, writtenAhead);
        }

        return new AdditionResult.Scanned(await recordScan.ExecuteAsync(scan, cancellationToken));

        SentEntry EntryOf(Submission submission) => (writtenAhead, request.Beer) switch
        {
            ({ } expected, var typed) => OfBeerWrittenAhead(submission, expected, typed, chosen),
            (_, BeerChoice.Named named) => OfNewBeer(submission, named),
            _ => OfNewCode(submission, ((BeerChoice.Known)request.Beer).Beer),
        };
    }

    private async Task<Beer?> FindChosenAsync(AdditionRequest request, CancellationToken cancellationToken) =>
        request.Beer is BeerChoice.Known { Beer: var beer }
        && !(await catalog.ReadHiddenFromAsync(request.Member, cancellationToken)).Contains(beer)
            ? await catalog.FindAsync(beer, cancellationToken)
            : null;

    private async Task<AdditionOutcome> SaveToTheEndAsync(
        AdditionRequest request,
        Func<Submission, SentEntry> entryOf,
        AdditionLimit limit,
        DateTimeOffset now)
    {
        var photo = PhotoName.Generate();
        await additions.AnnouncePhotoAsync(photo, now, CancellationToken.None);
        await photos.SaveAsync(photo, request.Photo, CancellationToken.None);
        var sent = entryOf(new Submission(request.Member, request.Code, request.Format, photo, now));
        var outcome = sent.Code is null
            ? await additions.AddFoundAsync(sent.Addition, limit, CancellationToken.None)
            : await additions.AddUnlessTooManyAsync(sent.Addition, sent.Code, sent.NewBeer, limit, CancellationToken.None);
        if (outcome != AdditionOutcome.Added)
        {
            await photos.EraseAsync(photo, CancellationToken.None);
        }

        return outcome;
    }

    private async Task SuggestStrengthAsync(AdditionRequest request, Beer writtenAhead)
    {
        if (request.Beer is BeerChoice.Named { Label.AlcoholByVolume: { } read }
            && read != writtenAhead.AlcoholByVolume
            && BeerCorrections.TryCreate(
                [BeerCorrection.TryCreate(BeerField.AlcoholByVolume, read.ToString(CultureInfo.InvariantCulture))])
                is { } strength)
        {
            await corrections.SuggestAsync(request.Member, writtenAhead.Id, strength, CancellationToken.None);
        }
    }

    private static SentEntry OfBeerWrittenAhead(Submission submission, Beer writtenAhead, BeerChoice typed, Beer? chosen)
    {
        var label = (typed as BeerChoice.Named)?.Label;
        return new SentEntry(
            Addition.OfBeerWrittenAhead(
                submission,
                writtenAhead.Id,
                ReadName((typed as BeerChoice.Named)?.Name.Value ?? chosen?.Name, label?.Variant?.Value),
                label?.Origin),
            Code: null,
            NewBeer: null);
    }

    private static BeerText ReadName(string? name, string? variant) =>
        BeerText.TryCreate($"{name} {variant}", out var read) || BeerText.TryCreate(name, out read)
            ? read
            : throw new InvalidOperationException("A beer is found under a name");

    private static SentEntry OfNewCode(Submission submission, BeerId beer) =>
        new(Addition.OfNewCode(submission, beer), CodeOf(submission, beer), NewBeer: null);

    private static SentEntry OfNewBeer(Submission submission, BeerChoice.Named typed)
    {
        var (name, label) = typed;
        var beer = new Beer
        {
            Id = new BeerId(Guid.CreateVersion7(submission.At)),
            Name = name.Value,
            Variant = label.Variant?.Value,
            AlcoholByVolume = label.AlcoholByVolume,
        };
        return new SentEntry(
            Addition.OfNewBeer(submission, beer.Id, name, label.Origin),
            CodeOf(submission, beer.Id),
            beer);
    }

    private static BeerCode CodeOf(Submission submission, BeerId beer) =>
        BeerCode.Of(submission.Code, beer, format: null, volumeCentiliters: null)
            .WithFormatPickedBy(submission.Member, submission.Format);

    private sealed record SentEntry(Addition Addition, BeerCode? Code, Beer? NewBeer);
}
