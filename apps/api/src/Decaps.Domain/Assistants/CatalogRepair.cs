using Decaps.Domain.Beers;
using Decaps.Domain.Extras;

namespace Decaps.Domain.Assistants;

public sealed class CatalogRepair
{
    public const int DailyLimit = 40;

    private static readonly TimeSpan Day = TimeSpan.FromDays(1);

    private CatalogRepair()
    {
    }

    public RepairId Id { get; private init; }

    public RepairKind Kind { get; private init; }

    public BeerId? BeerId { get; private init; }

    public string BeerName { get; private init; } = string.Empty;

    public IReadOnlyList<Gtin> Codes { get; private init; } = [];

    public string Before { get; private init; } = string.Empty;

    public DateTimeOffset RepairedAt { get; private init; }

    public static DateTimeOffset StartOfDay(DateTimeOffset now) => now - Day;

    public static CatalogRepair Replace(NamedBeer beer, Gtin misread, Gtin right, DateTimeOffset at) =>
        Of(RepairKind.CodeReplaced, beer, [right], misread.Value, at);

    public static CatalogRepair Move(Gtin code, NamedBeer from, NamedBeer to, DateTimeOffset at) =>
        Of(RepairKind.CodeMoved, to, [code], from.Name, at);

    public static CatalogRepair Merge(
        NamedBeer kept,
        NamedBeer duplicate,
        IReadOnlyList<Gtin> codes,
        DateTimeOffset at) =>
        Of(RepairKind.BeersMerged, kept, codes, duplicate.Name, at);

    public static CatalogRepair Approve(Beer typed, Beer right, Gtin code, DateTimeOffset at) =>
        Of(RepairKind.AdditionApproved, new NamedBeer(right.Id, right.Name), [code], typed.Name, at);

    public static CatalogRepair ApprovePhoto(NamedBeer beer, Gtin code, DateTimeOffset at) =>
        Of(RepairKind.AdditionApproved, beer, [code], beer.Name, at);

    public static CatalogRepair ApproveExtra(Extra typed, Extra right, Gtin code, DateTimeOffset at) =>
        Of(RepairKind.AdditionApproved, null, right.Name.Value, [code], typed.Name.Value, at);

    public static CatalogRepair CorrectExtra(
        Extra wrong,
        Extra right,
        IReadOnlyList<Gtin> codes,
        DateTimeOffset at) =>
        Of(RepairKind.ExtraCorrected, null, right.Name.Value, codes, wrong.Name.Value, at);

    private static CatalogRepair Of(
        RepairKind kind,
        NamedBeer beer,
        IReadOnlyList<Gtin> codes,
        string before,
        DateTimeOffset at) =>
        Of(kind, beer.Id, beer.Name, codes, before, at);

    private static CatalogRepair Of(
        RepairKind kind,
        BeerId? beer,
        string name,
        IReadOnlyList<Gtin> codes,
        string before,
        DateTimeOffset at) => new()
        {
            Id = new RepairId(Guid.CreateVersion7(at)),
            Kind = kind,
            BeerId = beer,
            BeerName = name,
            Codes = codes,
            Before = before,
            RepairedAt = at,
        };
}
