using System.Globalization;
using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Application.Extras;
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
    AddUnknownExtra addUnknownExtra,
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
        if (known is not ScanResult.UnknownCode { WrittenAhead: var writtenAhead } unknown)
        {
            return new AdditionResult.Scanned(known);
        }

        if (unknown.IsExtra)
        {
            return await AddExtraAsync(request, cancellationToken);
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

    private async Task<AdditionResult> AddExtraAsync(AdditionRequest request, CancellationToken cancellationToken)
    {
        if (await ReadExtraNameAsync(request, cancellationToken) is not { } name)
        {
            return new AdditionResult.UnknownBeer();
        }

        var label = new ExtraLabel(name, request.Format);
        var sent = new UnknownExtra(request.Member, request.Code, label, request.Photo);
        return await addUnknownExtra.ExecuteAsync(sent, cancellationToken) switch
        {
            ExtraAdditionResult.Added added => new AdditionResult.Scanned(new ScanResult.NotABeer(added.Extra)),
            ExtraAdditionResult.Blocked => new AdditionResult.Blocked(),
            ExtraAdditionResult.TooManyAdditions => new AdditionResult.TooManyAdditions(),
            var refused => throw new InvalidOperationException($"The code of a can cannot be the one of a beer: {refused}"),
        };
    }

    private async Task<BeerName?> ReadExtraNameAsync(AdditionRequest request, CancellationToken cancellationToken)
    {
        if (request.Beer is BeerChoice.Named named)
        {
            return named.Name;
        }

        var chosen = await FindChosenAsync(request, cancellationToken);
        return BeerName.TryCreate(chosen?.Name, out var name) ? name : null;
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
        var photo = await StoreAsync(request.Photo, now);
        PhotoName? backPhoto = request.BackPhoto is null ? null : await StoreAsync(request.BackPhoto, now);
        var sent = entryOf(new Submission(request.Member, request.Code, request.Format, photo, now, backPhoto));
        var outcome = sent.Code is null
            ? await additions.AddFoundAsync(sent.Addition, limit, CancellationToken.None)
            : await additions.AddUnlessTooManyAsync(sent.Addition, sent.Code, sent.NewBeer, limit, CancellationToken.None);
        if (outcome != AdditionOutcome.Added)
        {
            await EraseAsync(photo, backPhoto);
        }

        return outcome;
    }

    private async Task<PhotoName> StoreAsync(Photo photo, DateTimeOffset now)
    {
        var name = PhotoName.Generate();
        await additions.AnnouncePhotoAsync(name, now, CancellationToken.None);
        await photos.SaveAsync(name, photo, CancellationToken.None);
        return name;
    }

    private async Task EraseAsync(params IEnumerable<PhotoName?> names)
    {
        foreach (var name in names.OfType<PhotoName>())
        {
            await photos.EraseAsync(name, CancellationToken.None);
        }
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
