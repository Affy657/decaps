using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Reviews;

public sealed class ChangeRequest : Contribution
{
    private ChangeRequest()
    {
    }

    public ChangeRequestId Id { get; private init; }

    public BeerId? BeerId { get; private set; }

    public DateTimeOffset RequestedAt { get; private init; }

    public BeerCorrections Corrections
    {
        get => BeerCorrections.Known([BeerCorrection.Known(Field, Value), .. OtherCorrections]);
        private set
        {
            Field = value.All[0].Field;
            Value = value.All[0].Value;
            OtherCorrections = [.. value.All.Skip(1)];
        }
    }

    private BeerField Field { get; set; }

    private string Value { get; set; } = string.Empty;

    private List<BeerCorrection> OtherCorrections { get; set; } = [];

    public static ChangeRequest Open(MemberId member, BeerId beer, BeerCorrections corrections, DateTimeOffset at) => new()
    {
        Id = new ChangeRequestId(Guid.CreateVersion7(at)),
        MemberId = member,
        BeerId = beer,
        Corrections = corrections,
        RequestedAt = at,
    };

    public bool Approve(BeerCorrections accepted, DateTimeOffset at)
    {
        Corrections = accepted;
        return Approve(at);
    }

    public void FollowTo(BeerId kept) => BeerId = kept;
}
