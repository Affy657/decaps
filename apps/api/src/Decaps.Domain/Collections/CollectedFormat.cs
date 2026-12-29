using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed class CollectedFormat
{
    private CollectedFormat()
    {
    }

    public BeerFormat Format { get; private init; }

    public Gtin Code { get; private set; }

    public ScanId ScanId { get; private set; }

    public DateTimeOffset AddedAt { get; private set; }

    public DateTimeOffset? RemovedAt { get; private set; }

    internal static CollectedFormat From(BeerScan scan)
    {
        var collected = new CollectedFormat { Format = scan.Format };
        collected.Renew(scan);
        return collected;
    }

    internal CollectedFormat Copy() => As(Format);

    internal CollectedFormat As(BeerFormat format)
    {
        var copy = new CollectedFormat { Format = format };
        copy.CopyFrom(this);
        return copy;
    }

    internal void CopyFrom(CollectedFormat other)
    {
        Code = other.Code;
        ScanId = other.ScanId;
        AddedAt = other.AddedAt;
        RemovedAt = other.RemovedAt;
    }

    internal void Renew(BeerScan scan)
    {
        Code = scan.Code;
        ScanId = scan.Id;
        AddedAt = scan.At;
        RemovedAt = null;
    }

    internal void CorrectCode(Gtin right) => Code = right;

    internal void Remove(DateTimeOffset at) => RemovedAt ??= at;

    internal void Restore() => RemovedAt = null;
}
