using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Reviews;

public sealed class CodeClaim : Contribution
{
    private CodeClaim()
    {
    }

    public CodeClaimId Id { get; private init; }

    public Gtin Gtin { get; private set; }

    public BeerId? BeerId { get; private set; }

    public BeerName? Name { get; private init; }

    public DateTimeOffset ClaimedAt { get; private init; }

    public static CodeClaim Open(MemberId member, Gtin code, RightBeer right, DateTimeOffset at) => new()
    {
        Id = new CodeClaimId(Guid.CreateVersion7(at)),
        MemberId = member,
        Gtin = code,
        BeerId = (right as RightBeer.Known)?.Beer,
        Name = (right as RightBeer.Named)?.Name,
        ClaimedAt = at,
    };

    public void FollowTo(BeerId kept) => BeerId = kept;

    public void CorrectCode(Gtin right) => Gtin = right;
}
