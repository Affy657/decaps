using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Collections;

public sealed class Wish
{
    private Wish()
    {
    }

    public MemberId MemberId { get; private init; }

    public BeerId BeerId { get; private init; }

    public DateTimeOffset MadeAt { get; private init; }

    public static Wish For(MemberId member, BeerId beer, DateTimeOffset at) =>
        new() { MemberId = member, BeerId = beer, MadeAt = at };

    public Wish MoveTo(BeerId beer) => For(MemberId, beer, MadeAt);
}
