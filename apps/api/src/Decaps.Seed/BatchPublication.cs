using Decaps.Application.Additions;
using Decaps.Application.Beers;
using Decaps.Application.Notifications;
using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

public sealed class BatchPublication(
    DecapsDbContext context,
    ICatalogEditor editor,
    IAdditionReview review,
    IPhotoStore photos,
    AnnounceApprovals announceApprovals)
{
    private const string PublicationFile = "publication.json";

    public async Task<string> ExecuteAsync(string folder, CancellationToken cancellationToken)
    {
        var publication = await CatalogFile.ReadAsync<Publication>(
            Path.Combine(folder, PublicationFile),
            cancellationToken);
        var beers = publication.Beers.Select(ToBeer).ToList();
        var codes = publication.Codes.Select(ToCode).ToList();
        var prepared = await ReadPhotosAsync(publication.Photos, folder, cancellationToken);

        var published = new List<(BeerId Beer, PhotoName Photo)>();
        foreach (var (beer, photo) in prepared)
        {
            published.Add((beer, await photos.PublishAsync(photo, cancellationToken)));
        }

        await context.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            context.ChangeTracker.Clear();
            await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
            await CorrectAsync(beers, codes, published, cancellationToken);
            await DecideAsync(publication, cancellationToken);
            await transaction.CommitAsync(cancellationToken);
        });
        await announceApprovals.ExecuteAsync(cancellationToken);
        return $"{beers.Count} beers completed, {published.Count} photos published, "
            + $"{publication.Duplicates.Count} duplicates merged, "
            + $"{publication.Approved.Count} additions approved, {publication.Rejected.Count} rejected";
    }

    private async Task CorrectAsync(
        List<Beer> beers,
        List<BeerCode> codes,
        List<(BeerId Beer, PhotoName Photo)> published,
        CancellationToken cancellationToken)
    {
        foreach (var beer in beers)
        {
            Require(await editor.CorrectAsync(beer, cancellationToken), beer.Id);
        }

        foreach (var code in codes)
        {
            Require(await editor.CorrectAsync(code, cancellationToken), code.Gtin);
        }

        foreach (var (beer, photo) in published)
        {
            Require(await editor.PhotographAsync(beer, photo, cancellationToken), beer);
        }
    }

    private async Task DecideAsync(Publication publication, CancellationToken cancellationToken)
    {
        var approved = publication.Approved.Select(id => new AdditionId(id)).ToList();
        var newBeers = await context.Additions
            .Where(addition => approved.Contains(addition.Id) && addition.Name != null)
            .Select(addition => new { addition.Id, addition.BeerId })
            .ToListAsync(cancellationToken);
        var duplicates = publication.Duplicates.Select(duplicate => (BeerId?)new BeerId(duplicate.Beer)).ToHashSet();
        if (newBeers.Find(addition => duplicates.Contains(addition.BeerId)) is { } contradiction)
        {
            throw new InvalidDataException(
                $"Nothing published, approved as a new beer and merged: {contradiction.Id.Value}");
        }

        var discovered = newBeers.Select(addition => addition.Id).ToList();
        await ApproveAsync(discovered, cancellationToken);
        foreach (var (beer, kept) in publication.Duplicates)
        {
            Require(await editor.MergeAsync(new BeerId(kept), new BeerId(beer), cancellationToken), beer);
        }

        await ApproveAsync(approved.Except(discovered), cancellationToken);
        foreach (var rejected in publication.Rejected)
        {
            Require(await review.RejectAsync(new AdditionId(rejected), cancellationToken), rejected);
        }
    }

    private async Task ApproveAsync(IEnumerable<AdditionId> additions, CancellationToken cancellationToken)
    {
        foreach (var addition in additions)
        {
            Require(await review.ApproveAsync(addition, cancellationToken), addition);
        }
    }

    private static async Task<List<(BeerId Beer, CatalogPhoto Photo)>> ReadPhotosAsync(
        IReadOnlyList<PreparedPhoto> prepared,
        string folder,
        CancellationToken cancellationToken)
    {
        var read = new List<(BeerId, CatalogPhoto)>();
        foreach (var (beer, small, large) in prepared)
        {
            read.Add((new BeerId(beer), await ReadPhotoAsync(folder, small, large, cancellationToken)));
        }

        return read;
    }

    private static async Task<CatalogPhoto> ReadPhotoAsync(
        string folder,
        string small,
        string large,
        CancellationToken cancellationToken) =>
        Photo.TryCreate(await ReadFileAsync(folder, small, cancellationToken), out var smallPhoto)
        && Photo.TryCreate(await ReadFileAsync(folder, large, cancellationToken), out var largePhoto)
        && CatalogPhoto.TryCreate(smallPhoto, largePhoto, out var photo)
            ? photo
            : throw new InvalidDataException($"Expected a photo 320 px high and one 960 px high, without metadata: {small}, {large}");

    private static Task<byte[]> ReadFileAsync(string folder, string file, CancellationToken cancellationToken) =>
        Path.GetFileName(file) == file
            ? File.ReadAllBytesAsync(Path.Combine(folder, file), cancellationToken)
            : throw new InvalidDataException($"Not a file of the batch: {file}");

    private static Beer ToBeer(CompletedBeer beer) =>
        Beer.Describe(
            new BeerId(beer.Id),
            beer.Name,
            beer.Brand,
            beer.Variant,
            beer.Style,
            beer.Color,
            beer.AlcoholByVolume)
        ?? throw new InvalidDataException($"Invalid beer: {beer.Name}");

    private static BeerCode ToCode(CompletedCode code)
    {
        var beer = code.Beer is { } id ? new BeerId(id) : (BeerId?)null;
        return Gtin.TryCreate(code.Gtin, out var gtin)
            && BeerCode.Describe(gtin, code.Pack, beer, code.Format, code.VolumeCentiliters) is { } described
                ? described
                : throw new InvalidDataException($"Invalid code: {code.Gtin}");
    }

    private static void Require(CatalogChange change, object subject)
    {
        if (change != CatalogChange.Done)
        {
            throw new InvalidDataException($"Nothing published, {change}: {subject}");
        }
    }
}
