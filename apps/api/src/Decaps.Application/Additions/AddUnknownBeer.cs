using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public sealed class AddUnknownBeer(
    RecordScan recordScan,
    IBeerCatalog catalog,
    IAdditionStore additions,
    IPhotoStore photos,
    TimeProvider time)
{
    public async Task<AdditionResult> ExecuteAsync(AdditionRequest request, CancellationToken cancellationToken)
    {
        var scan = new ScanRequest(request.Member, request.Scan, request.Code, request.Format);
        var known = await recordScan.ExecuteAsync(scan, cancellationToken);
        if (known is not ScanResult.UnknownCode)
        {
            return new AdditionResult.Scanned(known);
        }

        if (await additions.IsBlockedAsync(request.Member, cancellationToken))
        {
            return new AdditionResult.Blocked();
        }

        if (request.Beer is BeerChoice.Known chosen && !await CanChooseAsync(request.Member, chosen.Beer, cancellationToken))
        {
            return new AdditionResult.UnknownBeer();
        }

        var now = time.GetUtcNow();
        var limit = AdditionLimit.Of(request.Member, now);
        if (await additions.CountSinceAsync(limit.Member, limit.Since, cancellationToken) >= limit.Count
            || await SaveToTheEndAsync(request, now, limit) == AdditionOutcome.TooMany)
        {
            return new AdditionResult.TooManyAdditions();
        }

        return new AdditionResult.Scanned(await recordScan.ExecuteAsync(scan, cancellationToken));
    }

    private async Task<bool> CanChooseAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        await catalog.HasAsync(beer, cancellationToken)
        && !(await catalog.ReadHiddenFromAsync(member, cancellationToken)).Contains(beer);

    private async Task<AdditionOutcome> SaveToTheEndAsync(AdditionRequest request, DateTimeOffset now, AdditionLimit limit)
    {
        var photo = PhotoName.Generate();
        await additions.AnnouncePhotoAsync(photo, now, CancellationToken.None);
        await photos.SaveAsync(photo, request.Photo, CancellationToken.None);
        var submission = new Submission(request.Member, request.Code, request.Format, photo, now);
        var outcome = await AddAsync(submission, request.Beer, limit);
        if (outcome != AdditionOutcome.Added)
        {
            await photos.EraseAsync(photo, CancellationToken.None);
        }

        return outcome;
    }

    private Task<AdditionOutcome> AddAsync(Submission submission, BeerChoice choice, AdditionLimit limit)
    {
        if (choice is BeerChoice.Known { Beer: var known })
        {
            return additions.AddUnlessTooManyAsync(
                Addition.OfNewCode(submission, known),
                CodeOf(submission, known),
                newBeer: null,
                limit,
                CancellationToken.None);
        }

        var (name, label) = (BeerChoice.Named)choice;
        var beer = new Beer
        {
            Id = new BeerId(Guid.CreateVersion7(submission.At)),
            Name = name.Value,
            Variant = label.Variant?.Value,
            AlcoholByVolume = label.AlcoholByVolume,
        };
        return additions.AddUnlessTooManyAsync(
            Addition.OfNewBeer(submission, beer.Id, name, label.Origin),
            CodeOf(submission, beer.Id),
            beer,
            limit,
            CancellationToken.None);
    }

    private static BeerCode CodeOf(Submission submission, BeerId beer) =>
        BeerCode.Of(submission.Code, beer, format: null, volumeCentiliters: null)
            .WithFormatPickedBy(submission.Member, submission.Format);
}
