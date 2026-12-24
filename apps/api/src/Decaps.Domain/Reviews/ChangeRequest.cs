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

    public BeerField Field { get; private init; }

    public string Value { get; private init; } = string.Empty;

    public DateTimeOffset RequestedAt { get; private init; }

    public static ChangeRequest Open(MemberId member, BeerId beer, BeerCorrection correction, DateTimeOffset at) => new()
    {
        Id = new ChangeRequestId(Guid.CreateVersion7(at)),
        MemberId = member,
        BeerId = beer,
        Field = correction.Field,
        Value = correction.Value,
        RequestedAt = at,
    };

    public Beer ApplyTo(Beer beer) => BeerCorrection.Known(Field, Value).ApplyTo(beer);

    public void FollowTo(BeerId kept) => BeerId = kept;
}
