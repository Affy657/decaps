using Decaps.Application.Additions;
using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Application.Notifications;
using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Photos;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Seed;

public sealed class BatchPublication(
    DecapsDbContext context,
    ICatalogEditor editor,
    IBreweries breweries,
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
        var described = publication.Breweries.Select(ToBrewery).ToList();
        var beers = publication.Beers.Select(ToBeer).ToList();
        var infos = publication.Infos.Select(ToInfo).ToList();
        var codes = publication.Codes.Select(ToCode).ToList();
        var prepared = await ReadPhotosAsync(publication.Photos, folder, cancellationToken);

        var logos = await ReadLogosAsync(publication.Logos, folder, cancellationToken);

        var published = new List<(BeerId Beer, BeerFormat Format, PhotoName Photo)>();
        foreach (var (beer, format, photo) in prepared)
        {
            published.Add((beer, format, await photos.PublishAsync(photo, cancellationToken)));
        }

        var shown = await SaveAsync(logos, cancellationToken);
        var former = new List<PhotoName>();
        await context.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            context.ChangeTracker.Clear();
            await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
            await DescribeAsync(described, infos, cancellationToken);
            former = await ReplaceLogosAsync(shown, cancellationToken);
            await CorrectAsync(beers, codes, published, cancellationToken);
            await DecideAsync(publication, cancellationToken);
            await transaction.CommitAsync(cancellationToken);
        });
        foreach (var logo in former)
        {
            await photos.EraseAsync(logo.OfLogo, cancellationToken);
        }

        await announceApprovals.ExecuteAsync(cancellationToken);
        return $"{described.Count} breweries saved, {beers.Count} beers completed, {infos.Count} infos told, "
            + $"{published.Count} photos published, {shown.Count} logos published, {publication.Duplicates.Count} duplicates merged, "
            + $"{publication.Approved.Count} additions approved, {publication.Rejected.Count} rejected";
    }

    private async Task DescribeAsync(
        List<Brewery> described,
        List<BeerInfo> infos,
        CancellationToken cancellationToken)
    {
        foreach (var brewery in described)
        {
            Require(await breweries.SaveAsync(brewery, cancellationToken), BreweryChange.Done, brewery.Id.Value);
        }

        foreach (var info in infos)
        {
            Require(await breweries.InformAsync(info, cancellationToken), info.BeerId.Value);
        }
    }

    private async Task<List<(BreweryId Brewery, PhotoName Logo)>> SaveAsync(
        List<(BreweryId Brewery, BreweryLogo Logo)> logos,
        CancellationToken cancellationToken)
    {
        var saved = new List<(BreweryId, PhotoName)>();
        foreach (var (brewery, logo) in logos)
        {
            var name = PhotoName.Generate();
            await photos.SaveAsync(name.OfLogo, logo.Picture, cancellationToken);
            saved.Add((brewery, name));
        }

        return saved;
    }

    private async Task<List<PhotoName>> ReplaceLogosAsync(
        List<(BreweryId Brewery, PhotoName Logo)> shown,
        CancellationToken cancellationToken)
    {
        var former = new List<PhotoName>();
        foreach (var (brewery, logo) in shown)
        {
            var known = await breweries.FindAsync(brewery, cancellationToken);
            Require(known is null ? CatalogChange.NotFound : CatalogChange.Done, brewery.Value);
            former.AddRange(known?.Logo is { } replaced ? [replaced] : []);
            await breweries.ShowLogoAsync(brewery, logo, cancellationToken);
        }

        return former;
    }

    private async Task CorrectAsync(
        List<Beer> beers,
        List<BeerCode> codes,
        List<(BeerId Beer, BeerFormat Format, PhotoName Photo)> published,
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

        foreach (var (beer, format, photo) in published)
        {
            Require(await editor.PhotographAsync(beer, format, photo, cancellationToken), beer);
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

    private static async Task<List<(BeerId Beer, BeerFormat Format, CatalogPhoto Photo)>> ReadPhotosAsync(
        IReadOnlyList<PreparedPhoto> prepared,
        string folder,
        CancellationToken cancellationToken)
    {
        var read = new List<(BeerId, BeerFormat, CatalogPhoto)>();
        foreach (var (beer, format, small, large) in prepared)
        {
            read.Add((new BeerId(beer), format, await ReadPhotoAsync(folder, small, large, cancellationToken)));
        }

        return read;
    }

    private static async Task<List<(BreweryId Brewery, BreweryLogo Logo)>> ReadLogosAsync(
        IReadOnlyList<PreparedLogo> prepared,
        string folder,
        CancellationToken cancellationToken)
    {
        var read = new List<(BreweryId, BreweryLogo)>();
        foreach (var (brewery, file) in prepared)
        {
            read.Add((new BreweryId(brewery), await ReadLogoAsync(folder, file, cancellationToken)));
        }

        return read;
    }

    private static async Task<BreweryLogo> ReadLogoAsync(string folder, string file, CancellationToken cancellationToken) =>
        Photo.TryCreate(await ReadFileAsync(folder, file, cancellationToken), out var picture)
        && BreweryLogo.TryCreate(picture, out var logo)
            ? logo
            : throw new InvalidDataException($"Expected a logo {BreweryLogo.Side} px on each side, without metadata: {file}");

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

    private static Brewery ToBrewery(DescribedBrewery brewery) =>
        Brewery.Describe(
            new BreweryId(brewery.Id),
            brewery.Name,
            brewery.Country,
            brewery.City,
            brewery.FoundedIn,
            CatalogMapper.ToStory(brewery.Story, brewery.Id),
            CatalogMapper.ToCoordinates(brewery.Coordinates, brewery.Id))
        ?? throw new InvalidDataException($"Invalid brewery: {brewery.Name}");

    private static BeerInfo ToInfo(ToldBeer told) => new()
    {
        BeerId = new BeerId(told.Beer),
        BreweryId = told.Brewery is { } brewery ? new BreweryId(brewery) : null,
        Story = CatalogMapper.ToStory(told.Story, told.Beer),
    };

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

    private static void Require(CatalogChange change, object subject) => Require(change, CatalogChange.Done, subject);

    private static void Require<TChange>(TChange change, TChange done, object subject)
        where TChange : struct, Enum
    {
        if (!change.Equals(done))
        {
            throw new InvalidDataException($"Nothing published, {change}: {subject}");
        }
    }
}
