using Decaps.Application.Additions;
using Decaps.Application.Photos;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

public sealed class QueueDownload(DecapsDbContext context, IAdditionReview review, IPhotoStore photos)
{
    private const string QueueFile = "queue.json";

    public async Task<string> ExecuteAsync(string folder, CancellationToken cancellationToken)
    {
        Directory.CreateDirectory(folder);
        var additions = new List<QueuedAddition>();
        foreach (var toCheck in await review.ReadQueueAsync(int.MaxValue, cancellationToken))
        {
            additions.Add(await DownloadAsync(toCheck, folder, cancellationToken));
        }

        var beers = await ReadBeersAsync(cancellationToken);
        await CatalogFile.WriteAsync(Path.Combine(folder, QueueFile), new Queue(additions, beers), cancellationToken);
        return $"{additions.Count} additions to check, {beers.Count(beer => !beer.HasPhoto)} beers without a photo";
    }

    private async Task<QueuedAddition> DownloadAsync(
        AdditionToCheck toCheck,
        string folder,
        CancellationToken cancellationToken)
    {
        var addition = toCheck.Addition;
        var photo = addition.Photo is { } name ? await photos.ReadAsync(name, cancellationToken) : null;
        var file = photo is null ? null : $"{addition.Id.Value}{ExtensionOf(photo)}";
        if (photo is not null && file is not null)
        {
            await File.WriteAllBytesAsync(Path.Combine(folder, file), photo.Content, cancellationToken);
        }

        return new QueuedAddition(
            addition.Id.Value,
            toCheck.Beer.Id.Value,
            addition.Gtin.Value,
            addition.Name?.Value,
            addition.Format,
            file);
    }

    private async Task<IReadOnlyList<QueuedBeer>> ReadBeersAsync(CancellationToken cancellationToken)
    {
        var beers = await context.Beers.AsNoTracking().OrderBy(beer => beer.Name).ToListAsync(cancellationToken);
        var codes = (await context.BeerCodes.AsNoTracking().OrderBy(code => code.Gtin).ToListAsync(cancellationToken))
            .ToLookup(code => code.BeerId);
        return [.. beers.Select(beer => ToQueued(beer, codes[beer.Id]))];
    }

    private static QueuedBeer ToQueued(Beer beer, IEnumerable<BeerCode> codes) => new(
        beer.Id.Value,
        beer.Name,
        beer.Brand,
        beer.Variant,
        beer.Style,
        beer.Color,
        beer.AlcoholByVolume,
        beer.Photo is not null,
        [.. codes.Select(code => new QueuedCode(code.Gtin.Value, code.IsPack, code.Format, code.VolumeCentiliters))]);

    private static string ExtensionOf(Photo photo) => photo.Type == PhotoType.Webp ? ".webp" : ".jpg";
}
