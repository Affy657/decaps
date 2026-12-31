using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;

namespace Decaps.Domain.Extras;

public sealed class ExtraAddition : Contribution
{
    private ExtraAddition()
    {
    }

    public ExtraAdditionId Id { get; private init; }

    public Gtin Gtin { get; private init; }

    public ExtraId? ExtraId { get; private set; }

    public BeerName Name { get; private init; }

    public PhotoName? Photo { get; private init; }

    public DateTimeOffset AddedAt { get; private init; }

    public static ExtraAddition Of(Submission submission, ExtraId extra, BeerName name) => new()
    {
        Id = new ExtraAdditionId(Guid.CreateVersion7(submission.At)),
        MemberId = submission.Member,
        Gtin = submission.Code,
        ExtraId = extra,
        Name = name,
        Photo = submission.Photo,
        AddedAt = submission.At,
    };

    public void LeaveCatalogEntry() => ExtraId = null;
}
