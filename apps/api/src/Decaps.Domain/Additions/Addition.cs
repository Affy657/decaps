using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;

namespace Decaps.Domain.Additions;

public sealed class Addition : Contribution
{
    private Addition()
    {
    }

    public AdditionId Id { get; private init; }

    public Gtin Gtin { get; private set; }

    public BeerId? BeerId { get; private set; }

    public BeerName? Name { get; private set; }

    public BeerText? TypedName { get; private init; }

    public BeerText? Origin { get; private init; }

    public BeerFormat Format { get; private init; }

    public PhotoName? Photo { get; private init; }

    public PhotoName? BackPhoto { get; private init; }

    public DateTimeOffset AddedAt { get; private init; }

    public bool IsPhoto { get; private init; }

    public bool IsPhotoToRetake { get; private set; }

    public AdditionKind Kind => (IsPhoto, Name) switch
    {
        (true, _) => AdditionKind.Photo,
        (_, null) => AdditionKind.NewCode,
        _ => AdditionKind.NewBeer,
    };

    public bool BringsCode => !IsPhoto || TypedName is not null;

    public static Addition OfNewBeer(Submission submission, BeerId beer, BeerName name, BeerText? origin = null) =>
        From(submission, beer, name, origin);

    public static Addition OfNewCode(Submission submission, BeerId beer) => From(submission, beer);

    public static Addition OfPhoto(Submission submission, BeerId beer) => From(submission, beer, isPhoto: true);

    public static Addition OfBeerWrittenAhead(
        Submission submission,
        BeerId beer,
        BeerText typedName,
        BeerText? origin = null) =>
        From(submission, beer, origin: origin, typedName: typedName, isPhoto: true);

    public bool AskForAnotherPhoto(DateTimeOffset at)
    {
        if (Status == ReviewStatus.Rejected)
        {
            return IsPhotoToRetake;
        }

        if (!BringsCode)
        {
            base.Reject(at);
        }

        IsPhotoToRetake = true;
        return true;
    }

    public override bool Reject(DateTimeOffset at)
    {
        var isRejected = base.Reject(at);
        IsPhotoToRetake = IsPhotoToRetake && !isRejected;
        return isRejected;
    }

    public void FollowTo(BeerId kept, DateTimeOffset at)
    {
        BeerId = kept;
        if (Kind == AdditionKind.NewBeer && Status == ReviewStatus.ToCheck)
        {
            Name = null;
            Approve(at);
        }
    }

    public void CorrectCode(Gtin right) => Gtin = right;

    private static Addition From(
        Submission submission,
        BeerId beer,
        BeerName? name = null,
        BeerText? origin = null,
        BeerText? typedName = null,
        bool isPhoto = false) => new()
        {
            Id = new AdditionId(Guid.CreateVersion7(submission.At)),
            MemberId = submission.Member,
            Gtin = submission.Code,
            BeerId = beer,
            Name = name,
            TypedName = typedName,
            Origin = origin,
            IsPhoto = isPhoto,
            Format = submission.Format,
            Photo = submission.Photo,
            BackPhoto = submission.BackPhoto,
            AddedAt = submission.At,
        };
}
