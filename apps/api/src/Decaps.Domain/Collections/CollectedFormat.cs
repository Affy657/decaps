using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed class CollectedFormat
{
    private CollectedFormat()
    {
    }

    public BeerFormat Format { get; private init; }

    public Gtin Code { get; private init; }

    public ScanId ScanId { get; private init; }

    public DateTimeOffset AddedAt { get; private init; }

    internal static CollectedFormat From(BeerScan scan) =>
        new() { Format = scan.Format, Code = scan.Code, ScanId = scan.Id, AddedAt = scan.At };
}
