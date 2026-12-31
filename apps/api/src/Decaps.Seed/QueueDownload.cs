using Decaps.Application.Additions;
using Decaps.Application.Breweries;
using Decaps.Application.Photos;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Photos;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

public sealed class QueueDownload(
    DecapsDbContext context,
    IAdditionReview review,
    IBreweries breweries,
    IPhotoStore photos)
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

        var known = await breweries.ReadAllByNameAsync(cancellationToken);
        var beers = await ReadBeersAsync(cancellationToken);
        await CatalogFile.WriteAsync(
            Path.Combine(folder, QueueFile),
            new Queue(additions, [.. known.Select(ToDescribed)], beers),
            cancellationToken);
        return $"{additions.Count} additions to check, {beers.Count(beer => beer.PhotographedFormats is [])} beers without a photo";
    }

    private async Task<QueuedAddition> DownloadAsync(
        AdditionToCheck toCheck,
        string folder,
        CancellationToken cancellationToken)
    {
        var addition = toCheck.Addition;
        return new QueuedAddition(
            addition.Id.Value,
            addition.Kind,
            toCheck.Beer.Id.Value,
            addition.Gtin.Value,
            addition.Name?.Value ?? addition.TypedName?.Value,
            addition.Origin?.Value,
            toCheck.Code?.Format ?? addition.Format,
            await DownloadAsync(addition.Photo, folder, $"{addition.Id.Value}", cancellationToken),
            await DownloadAsync(addition.BackPhoto, folder, $"{addition.Id.Value}-back", cancellationToken));
    }

    private async Task<string?> DownloadAsync(
        PhotoName? name,
        string folder,
        string title,
        CancellationToken cancellationToken)
    {
        if (name is not { } known || await photos.ReadAsync(known, cancellationToken) is not { } photo)
        {
            return null;
        }

        var file = $"{title}{ExtensionOf(photo)}";
        await File.WriteAllBytesAsync(Path.Combine(folder, file), photo.Content, cancellationToken);
        return file;
    }

    private async Task<IReadOnlyList<QueuedBeer>> ReadBeersAsync(CancellationToken cancellationToken)
    {
        var beers = await context.Beers.AsNoTracking().OrderBy(beer => beer.Name).ToListAsync(cancellationToken);
        var codes = (await context.BeerCodes.AsNoTracking().OrderBy(code => code.Gtin).ToListAsync(cancellationToken))
            .ToLookup(code => code.BeerId);
        var infos = await context.BeerInfos.AsNoTracking().ToDictionaryAsync(info => info.BeerId, cancellationToken);
        return [.. beers.Select(beer => ToQueued(beer, infos.GetValueOrDefault(beer.Id), codes[beer.Id]))];
    }

    private static DescribedBrewery ToDescribed(Brewery brewery) => new(
        brewery.Id.Value,
        brewery.Name,
        brewery.Country,
        brewery.City,
        brewery.FoundedIn,
        ToCatalog(brewery.Story),
        ToCatalog(brewery.Coordinates));

    private static CatalogStory? ToCatalog(Story? story) =>
        story is null ? null : new CatalogStory(story.French.Value, story.English.Value);

    private static CatalogCoordinates? ToCatalog(Coordinates? coordinates) =>
        coordinates is null ? null : new CatalogCoordinates(coordinates.Latitude, coordinates.Longitude);

    private static QueuedBeer ToQueued(Beer beer, BeerInfo? info, IEnumerable<BeerCode> codes) => new(
        beer.Id.Value,
        beer.Name,
        beer.Brand,
        beer.Variant,
        beer.Style,
        beer.Color,
        beer.AlcoholByVolume,
        [.. beer.Photos.Select(photo => photo.Format).Order()],
        info?.BreweryId?.Value,
        ToCatalog(info?.Story),
        [.. codes.Select(code => new QueuedCode(code.Gtin.Value, code.IsPack, code.Format, code.VolumeCentiliters))]);

    private static string ExtensionOf(Photo photo) => photo.Type == PhotoType.Webp ? ".webp" : ".jpg";
}
