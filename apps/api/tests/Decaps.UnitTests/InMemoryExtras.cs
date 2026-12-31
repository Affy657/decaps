using Decaps.Application.Additions;
using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.UnitTests;

internal sealed class InMemoryExtras : IExtraStore, IExtraAdditions
{
    public static readonly Gtin GullCode = SampleCodes.Of("02000000000930");

    public static Extra Gull { get; } = new()
    {
        Id = new ExtraId(Guid.CreateVersion7()),
        Name = NameOf("Turbo Mouette Original"),
        Family = ExtraFamily.EnergyDrink,
        Format = BeerFormat.SlimCan25,
    };

    public List<CollectedExtra> Collected { get; } = [];

    public List<(ExtraAddition Addition, Extra Extra)> Added { get; } = [];

    public bool IsGullToFind { get; set; }

    public List<ExtraAddition> Found { get; } = [];

    public AdditionOutcome Outcome { get; set; } = AdditionOutcome.Added;

    public Task<ScannedExtra?> FindByCodeAsync(MemberId member, Gtin code, CancellationToken cancellationToken)
    {
        var extra = code == GullCode ? Gull : Added.Find(added => added.Addition.Gtin == code).Extra;
        return Task.FromResult(extra is null
            ? null
            : new ScannedExtra(
                extra,
                Collected.Find(collected => collected.MemberId == member && collected.ExtraId == extra.Id),
                IsToFind: extra == Gull && IsGullToFind));
    }

    public Task<AdditionOutcome> AddFoundAsync(
        ExtraAddition found,
        BeerFormat format,
        AdditionLimit limit,
        CancellationToken cancellationToken)
    {
        IsGullToFind = Outcome == AdditionOutcome.TooMany;
        if (Outcome == AdditionOutcome.Added)
        {
            Found.Add(found);
        }

        return Task.FromResult(Outcome);
    }

    public Task<AdditionOutcome> AddUnlessTooManyAsync(
        ExtraAddition addition,
        Extra extra,
        AdditionLimit limit,
        CancellationToken cancellationToken)
    {
        if (Outcome == AdditionOutcome.Added)
        {
            Added.Add((addition, extra));
        }

        return Task.FromResult(Outcome);
    }

    public Task<PhotoName?> FindPhotoAsync(MemberId member, ExtraId extra, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<bool> HasAsync(ExtraId extra, CancellationToken cancellationToken) =>
        Task.FromResult(extra == Gull.Id);

    public Task<IReadOnlyList<OwnedExtra>> ReadOwnedAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<OwnedExtra>>(
            [.. Collected.Where(collected => collected.MemberId == member).Select(collected => new OwnedExtra(Gull, collected))]);

    public Task<bool> SaveAsync(CollectedExtra collected, CancellationToken cancellationToken)
    {
        var isKnown = collected.ExtraId == Gull.Id || Added.Exists(added => added.Extra.Id == collected.ExtraId);
        if (isKnown)
        {
            Collected.Add(collected);
        }

        return Task.FromResult(isKnown);
    }

    public Task<bool> RemoveAsync(MemberId member, ExtraId extra, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    private static BeerText NameOf(string name) =>
        BeerText.TryCreate(name, out var text) ? text : throw new ArgumentException($"Invalid name: {name}", nameof(name));
}
