using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public sealed class AddUnknownBeer(
    RecordScan recordScan,
    IBeerCatalog catalog,
    IAdditionStore additions,
    IPhotoStore photos,
    TimeProvider time)
{
    public const int DailyLimit = 30;

    private static readonly TimeSpan Day = TimeSpan.FromDays(1);

    public async Task<AdditionResult> ExecuteAsync(AdditionRequest request, CancellationToken cancellationToken)
    {
        var scan = new ScanRequest(request.Member, request.Scan, request.Code, request.Format);
        var known = await recordScan.ExecuteAsync(scan, cancellationToken);
        if (known is not ScanResult.UnknownCode)
        {
            return new AdditionResult.Scanned(known);
        }

        if (request.Beer is BeerChoice.Known chosen && !await catalog.HasAsync(chosen.Beer, cancellationToken))
        {
            return new AdditionResult.UnknownBeer();
        }

        var now = time.GetUtcNow();
        if (await additions.CountSinceAsync(request.Member, now - Day, cancellationToken) >= DailyLimit)
        {
            return new AdditionResult.TooManyAdditions();
        }

        await SaveAsync(request, now, cancellationToken);
        return new AdditionResult.Scanned(await recordScan.ExecuteAsync(scan, cancellationToken));
    }

    private async Task SaveAsync(AdditionRequest request, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var photo = PhotoName.Generate();
        await photos.SaveAsync(photo, request.Photo, cancellationToken);
        var submission = new Submission(request.Member, request.Code, request.Format, photo, now);
        if (!await TryAddAsync(submission, request.Beer, cancellationToken))
        {
            await photos.EraseAsync(photo, cancellationToken);
        }
    }

    private Task<bool> TryAddAsync(Submission submission, BeerChoice choice, CancellationToken cancellationToken)
    {
        if (choice is BeerChoice.Known { Beer: var known })
        {
            return additions.TryAddAsync(
                Addition.OfNewCode(submission, known),
                CodeOf(submission, known),
                newBeer: null,
                cancellationToken);
        }

        var name = ((BeerChoice.Named)choice).Name;
        var beer = new Beer { Id = new BeerId(Guid.CreateVersion7(submission.At)), Name = name.Value };
        return additions.TryAddAsync(
            Addition.OfNewBeer(submission, beer.Id, name),
            CodeOf(submission, beer.Id),
            beer,
            cancellationToken);
    }

    private static BeerCode CodeOf(Submission submission, BeerId beer) =>
        BeerCode.Of(submission.Code, beer, submission.Format, volumeCentiliters: null);
}
