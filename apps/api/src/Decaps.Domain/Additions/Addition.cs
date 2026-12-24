using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Domain.Additions;

public sealed class Addition
{
    private Addition()
    {
    }

    public AdditionId Id { get; private init; }

    public MemberId? MemberId { get; private init; }

    public Gtin Gtin { get; private init; }

    public BeerId? BeerId { get; private init; }

    public BeerName? Name { get; private init; }

    public BeerFormat Format { get; private init; }

    public PhotoName Photo { get; private init; }

    public AdditionStatus Status { get; private init; }

    public DateTimeOffset AddedAt { get; private init; }

    public static Addition OfNewBeer(Submission submission, BeerId beer, BeerName name) => From(submission, beer, name);

    public static Addition OfNewCode(Submission submission, BeerId beer) => From(submission, beer, name: null);

    private static Addition From(Submission submission, BeerId beer, BeerName? name) => new()
    {
        Id = new AdditionId(Guid.CreateVersion7(submission.At)),
        MemberId = submission.Member,
        Gtin = submission.Code,
        BeerId = beer,
        Name = name,
        Format = submission.Format,
        Photo = submission.Photo,
        Status = AdditionStatus.ToCheck,
        AddedAt = submission.At,
    };
}
