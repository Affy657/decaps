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

    public ScanId ScanId { get; private set; }

    public DateTimeOffset AddedAt { get; private set; }

    public Rating? Rating { get; private set; }

    public bool IsLiked { get; private set; }

    public bool IsDiscovery { get; private set; }

    public Taste Taste { get; private set; } = Taste.Unknown;

    public int? FavoritePosition { get; private set; }

    public BeerFormat? FavoriteFormat { get; private set; }

    public bool IsOwned => Formats.Count > 0;

    public bool IsForgotten => _formats.Count == 0;

    public IReadOnlyList<CollectedFormat> Formats => _formats.FindAll(format => format.RemovedAt is null);

    public static CollectedBeer Uncap(MemberId member, BeerId beer, BeerScan scan)
    {
        var collected = new CollectedBeer { MemberId = member, BeerId = beer };
        collected.Add(scan);
        return collected;
    }

    public bool Has(BeerScan scan) =>
        _formats.Exists(known => known.ScanId == scan.Id) || Owns(scan.Format);

    public bool Add(BeerScan scan)
    {
        if (Has(scan))
        {
            return false;
        }

        if (!IsOwned)
        {
            StartWith(scan);
        }

        if (Find(scan.Format) is { } removed)
        {
            removed.Renew(scan);
        }
        else
        {
            _formats.Add(CollectedFormat.From(scan));
        }

        return true;
    }

    public void Discover() => IsDiscovery = true;

    public void Rate(Rating? rating) => Rating = rating;

    public void Like(bool isLiked) => IsLiked = isLiked;

    public void Describe(Taste taste) => Taste = taste;

    public bool Judge(Opinion opinion)
    {
        var isChanged = opinion != new Opinion(Rating, IsLiked, Taste);
        (Rating, IsLiked, Taste) = (opinion.Rating, opinion.IsLiked, opinion.Taste);
        return isChanged;
    }

    public void PutInFavorites(int position, BeerFormat? format) =>
        (FavoritePosition, FavoriteFormat) = (position, format ?? FavoriteFormat);

    public void LeaveFavorites() => (FavoritePosition, FavoriteFormat) = (null, null);

    public bool Owns(BeerFormat format) => Formats.Any(owned => owned.Format == format);

    public void Remove(DateTimeOffset at) => _formats.ForEach(format => format.Remove(at));

    public void Restore()
    {
        if (!IsOwned)
        {
            var removal = _formats.Max(format => format.RemovedAt);
            _formats.FindAll(format => format.RemovedAt == removal).ForEach(format => format.Restore());
        }
    }

    public bool RemoveFormat(BeerFormat format, DateTimeOffset at)
    {
        var collected = Find(format);
        collected?.Remove(at);
        return collected is not null;
    }

    public bool RestoreFormat(BeerFormat format)
    {
        var collected = Find(format);
        collected?.Restore();
        return collected is not null;
    }

    public bool Forget(DateTimeOffset until) => _formats.RemoveAll(format => format.RemovedAt <= until) > 0;

    public void Discard(Gtin code) => _formats.RemoveAll(format => format.Code == code);

    public void CorrectCode(Gtin misread, Gtin right) =>
        _formats.FindAll(format => format.Code == misread).ForEach(format => format.CorrectCode(right));

    public void CorrectFormat(Gtin code, BeerFormat wrong, BeerFormat right, DateTimeOffset at)
    {
        if (_formats.Find(format => format.Code == code && format.Format == wrong) is { } corrected)
        {
            Correct(corrected, right, at);
        }
        else if (IsOwned && _formats.Find(format => format.Code == code && format.RemovedAt is not null) is { } setAside)
        {
            setAside.Restore();
            Correct(setAside, right, at);
        }
    }

    public CollectedBeer TakeOut(Gtin code)
    {
        var taken = new CollectedBeer { MemberId = MemberId, BeerId = BeerId };
        taken._formats.AddRange(_formats.FindAll(format => format.Code == code).Select(format => format.Copy()));
        Discard(code);
        if (IsOwned)
        {
            var first = taken._formats.OrderBy(format => format.AddedAt).First();
            (taken.ScanId, taken.AddedAt) = (first.ScanId, first.AddedAt);
            StartFromOldestFormatAfterLosing(taken.ScanId);
        }
        else
        {
            (taken.ScanId, taken.AddedAt, taken.Rating, taken.IsLiked) = (ScanId, AddedAt, Rating, IsLiked);
            taken.Taste = Taste;
            (taken.FavoritePosition, taken.FavoriteFormat) = (FavoritePosition, FavoriteFormat);
            LeaveFavorites();
        }

        return taken;
    }

    public CollectedBeer MoveTo(BeerId beer)
    {
        var moved = new CollectedBeer { MemberId = MemberId, BeerId = beer };
        moved.CopyFrom(this);
        return moved;
    }

    public void Join(CollectedBeer moved)
    {
        if (!IsOwned)
        {
            CopyFrom(moved);
            return;
        }

        TakeOpinion(moved);
        moved._formats.FindAll(format => Find(format.Format) is not { RemovedAt: null }).ForEach(Put);
    }

    public void Absorb(CollectedBeer duplicate)
    {
        if (!IsOwned && duplicate.IsOwned)
        {
            CopyFrom(duplicate);
            return;
        }

        if (duplicate.IsOwned)
        {
            AbsorbOpinion(duplicate);
        }

        duplicate._formats.FindAll(IsWorthTaking).ForEach(Put);
    }

    public BeerFormat? FormatOf(ScanId scan) => _formats.Find(known => known.ScanId == scan)?.Format;

    public ScanOutcome OutcomeOf(ScanId scan)
    {
        if (scan == ScanId)
        {
            return ScanOutcome.NewBeer;
        }

        return FormatOf(scan) is null ? ScanOutcome.AlreadyOwned : ScanOutcome.NewFormat;
    }

    private void Correct(CollectedFormat corrected, BeerFormat right, DateTimeOffset at)
    {
        var known = Find(right);
        if (known == corrected)
        {
            return;
        }

        if (FavoriteFormat == corrected.Format)
        {
            FavoriteFormat = right;
        }

        if (known is { RemovedAt: null } && corrected.RemovedAt is null)
        {
            corrected.Remove(at);
            return;
        }

        _formats.Remove(corrected);
        if (known is null)
        {
            _formats.Add(corrected.As(right));
        }
        else if (corrected.RemovedAt is null)
        {
            known.CopyFrom(corrected);
        }
    }

    private void StartWith(BeerScan scan)
    {
        ScanId = scan.Id;
        AddedAt = scan.At;
        IsDiscovery = false;
        Rating = null;
        IsLiked = false;
        Taste = Taste.Unknown;
        LeaveFavorites();
        _formats.RemoveAll(removed => removed.Format != scan.Format);
    }

    private void StartFromOldestFormatAfterLosing(ScanId taken)
    {
        if (ScanId == taken)
        {
            var oldest = Formats.OrderBy(format => format.AddedAt).First();
            (ScanId, AddedAt) = (oldest.ScanId, oldest.AddedAt);
        }
    }

    private void AbsorbOpinion(CollectedBeer duplicate)
    {
        if (duplicate.AddedAt < AddedAt)
        {
            ScanId = duplicate.ScanId;
            AddedAt = duplicate.AddedAt;
        }

        IsDiscovery |= duplicate.IsDiscovery;
        TakeOpinion(duplicate);
    }

    private void TakeOpinion(CollectedBeer other)
    {
        Rating ??= other.Rating;
        IsLiked |= other.IsLiked;
        Taste = Taste == Taste.Unknown ? other.Taste : Taste;
        FavoritePosition = new[] { FavoritePosition, other.FavoritePosition }.Min();
        FavoriteFormat ??= other.FavoriteFormat;
    }

    private bool IsWorthTaking(CollectedFormat format) =>
        Find(format.Format) is not { } known
        || (format.RemovedAt is null && (known.RemovedAt is not null || format.AddedAt < known.AddedAt));

    private void CopyFrom(CollectedBeer other)
    {
        ScanId = other.ScanId;
        AddedAt = other.AddedAt;
        IsDiscovery = other.IsDiscovery;
        Rating = other.Rating;
        IsLiked = other.IsLiked;
        Taste = other.Taste;
        FavoritePosition = other.FavoritePosition;
        FavoriteFormat = other.FavoriteFormat;
        _formats.RemoveAll(format => other.Find(format.Format) is null);
        other._formats.ForEach(Put);
    }

    private void Put(CollectedFormat format)
    {
        if (Find(format.Format) is { } known)
        {
            known.CopyFrom(format);
        }
        else
        {
            _formats.Add(format.Copy());
        }
    }

    private CollectedFormat? Find(BeerFormat format) => _formats.Find(collected => collected.Format == format);
}
