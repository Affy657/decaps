using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Collections;

public sealed class CollectedBeer
{
    private readonly List<CollectedFormat> _formats = [];

    private CollectedBeer()
    {
    }

    public MemberId MemberId { get; private init; }

    public BeerId BeerId { get; private init; }

    public ScanId ScanId { get; private init; }

    public DateTimeOffset AddedAt { get; private init; }

    public Rating? Rating { get; private set; }

    public bool IsLiked { get; private set; }

    public IReadOnlyList<CollectedFormat> Formats => _formats;

    public static CollectedBeer Uncap(MemberId member, BeerId beer, BeerScan scan)
    {
        var collected = new CollectedBeer { MemberId = member, BeerId = beer, ScanId = scan.Id, AddedAt = scan.At };
        collected._formats.Add(CollectedFormat.From(scan));
        return collected;
    }

    public bool Add(BeerScan scan)
    {
        if (_formats.Exists(owned => owned.Format == scan.Format || owned.ScanId == scan.Id))
        {
            return false;
        }

        _formats.Add(CollectedFormat.From(scan));
        return true;
    }

    public void Rate(Rating? rating) => Rating = rating;

    public void Like(bool isLiked) => IsLiked = isLiked;

    public BeerFormat? FormatOf(ScanId scan) => _formats.Find(owned => owned.ScanId == scan)?.Format;

    public ScanOutcome OutcomeOf(ScanId scan)
    {
        if (scan == ScanId)
        {
            return ScanOutcome.NewBeer;
        }

        return FormatOf(scan) is null ? ScanOutcome.AlreadyOwned : ScanOutcome.NewFormat;
    }
}
