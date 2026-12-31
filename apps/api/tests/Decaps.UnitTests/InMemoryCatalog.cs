using Decaps.Application.Additions;
using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.UnitTests;

internal sealed class InMemoryCatalog : IBeerCatalog, IAdditionStore
{
    private readonly Dictionary<Gtin, CatalogMatch> _matches = [];
    private readonly List<Beer> _beers = [];
    private readonly List<Addition> _additions = [];

    public IReadOnlyList<Addition> Additions => _additions;

    public HashSet<PhotoName> AnnouncedPhotos { get; } = [];

    public HashSet<BeerId> Hidden { get; } = [];

    public HashSet<BeerId> WrittenAhead { get; } = [];

    public int ReadsLeft { get; set; } = int.MaxValue;

    public MemberId? Blocked { get; set; }

    public Action? BeforeAdding { get; set; }

    public void Add(Beer beer) => _beers.Add(beer);

    public void Add(Addition addition) => _additions.Add(addition);

    public void Add(BeerCode code) =>
        _matches.Add(code.Gtin, new CatalogMatch(code, _beers.Find(beer => beer.Id == code.BeerId)));

    public Beer BeerOf(BeerId id) => _beers.Single(beer => beer.Id == id);

    public Task<CatalogMatch?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken) =>
        Task.FromResult(ReadsLeft-- > 0 ? _matches.GetValueOrDefault(gtin) : null);

    public Task<IReadOnlyList<CatalogMatch>> FindSimilarCodesAsync(
        IReadOnlyCollection<Gtin> codes,
        CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<CatalogMatch>>(
            [.. _matches.Values.Where(match => codes.Any(match.Code.Gtin.IsSimilarTo))]);

    public Task FillFormatAsync(Gtin gtin, BeerFormat format, MemberId pickedBy, CancellationToken cancellationToken)
    {
        var (code, beer) = _matches[gtin];
        _matches[gtin] = new CatalogMatch(code.Format is null ? code.WithFormatPickedBy(pickedBy, format) : code, beer);
        return Task.CompletedTask;
    }

    public Task<Beer?> FindAsync(BeerId beer, CancellationToken cancellationToken) =>
        Task.FromResult(_beers.Find(known => known.Id == beer));

    public Task<bool> IsToFindAsync(BeerId beer, CancellationToken cancellationToken) =>
        Task.FromResult(IsToFind(beer));

    public Task<IReadOnlySet<BeerId>> ReadToFindAsync(
        IReadOnlyCollection<BeerId> among,
        CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlySet<BeerId>>(among.Where(IsToFind).ToHashSet());

    public Task<IReadOnlyList<Beer>> ReadAllAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<Beer>>([.. _beers.OrderBy(beer => beer.Name, StringComparer.Ordinal)]);

    public Task<IReadOnlySet<BeerId>> ReadHiddenFromAsync(MemberId reader, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlySet<BeerId>>(Hidden);

    public Task<IReadOnlyList<MatchedBeer>> SearchAsync(
        string words,
        IReadOnlyCollection<BeerId> except,
        int limit,
        CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<MatchedBeer>>(
        [
            .. _beers
                .Where(beer => !except.Contains(beer.Id))
                .Select(beer => new MatchedBeer(
                    beer,
                    beer.Name.Contains(words, StringComparison.Ordinal),
                    beer.Brand is { } brand && words.Contains(brand, StringComparison.Ordinal)))
                .Where(match => match.IsLookAlike || match.IsOfNamedBrand)
                .Take(limit),
        ]);

    public Task<ILookup<BeerId, Beer>> FindLookAlikesAsync(
        IReadOnlyList<Beer> beers,
        IReadOnlyCollection<BeerId> except,
        int limit,
        CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<bool> IsBlockedAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(member == Blocked);

    public Task<bool> HasAddedCodeAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(_additions.Exists(addition => addition.MemberId == member && addition.BringsCode));

    public Task<int> CountSinceAsync(MemberId member, DateTimeOffset since, CancellationToken cancellationToken) =>
        Task.FromResult(_additions.Count(addition => addition.MemberId == member && addition.AddedAt > since));

    public Task AnnouncePhotoAsync(PhotoName photo, DateTimeOffset now, CancellationToken cancellationToken)
    {
        AnnouncedPhotos.Add(photo);
        return Task.CompletedTask;
    }

    public Task<AdditionOutcome> AddUnlessTooManyAsync(
        Addition addition,
        BeerCode? code,
        Beer? newBeer,
        AdditionLimit limit,
        CancellationToken cancellationToken)
    {
        BeforeAdding?.Invoke();
        cancellationToken.ThrowIfCancellationRequested();
        if (code is not null && _matches.ContainsKey(code.Gtin))
        {
            return Task.FromResult(AdditionOutcome.CodeTaken);
        }

        if (_additions.Count(other => other.MemberId == limit.Member && other.AddedAt > limit.Since) >= limit.Count)
        {
            return Task.FromResult(AdditionOutcome.TooMany);
        }

        if (newBeer is not null)
        {
            Add(newBeer);
        }

        _additions.Add(addition);
        if (code is not null)
        {
            Add(code);
        }

        return Task.FromResult(AdditionOutcome.Added);
    }

    public async Task<AdditionOutcome> AddFoundAsync(
        Addition found,
        AdditionLimit limit,
        CancellationToken cancellationToken)
    {
        BeforeAdding?.Invoke();
        if (!await IsToFindAsync(found.BeerId!.Value, cancellationToken))
        {
            return AdditionOutcome.CodeTaken;
        }

        var (code, beer) = _matches[found.Gtin];
        _matches[found.Gtin] = new CatalogMatch(code.WithFormatPickedBy(found.MemberId!.Value, found.Format), beer);
        _additions.Add(found);
        return AdditionOutcome.Added;
    }

    public Task<PhotoName?> FindPhotoToKeepAsync(
        MemberId member,
        BeerId beer,
        BeerFormat format,
        CancellationToken cancellationToken) =>
        Task.FromResult(_additions.FindLast(addition =>
            addition.MemberId == member
            && addition.BeerId == beer
            && addition.Format == format
            && !addition.IsPhotoToRetake)?.Photo);

    public Task<PhotoName?> FindPhotoAsync(
        MemberId member,
        BeerId beer,
        BeerFormat format,
        CancellationToken cancellationToken) =>
        Task.FromResult(_additions
            .Find(addition => addition.MemberId == member && addition.BeerId == beer && addition.Format == format)?.Photo);

    private bool IsToFind(BeerId beer) =>
        WrittenAhead.Contains(beer) && !_additions.Exists(addition => addition.BeerId == beer);
}
