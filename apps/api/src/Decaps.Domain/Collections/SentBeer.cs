using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Collections;

public sealed class SentBeer
{
    private SentBeer()
    {
    }

    public MemberId SenderId { get; private init; }

    public MemberId RecipientId { get; private init; }

    public BeerId BeerId { get; private init; }

    public SentWord Word { get; private init; }

    public DateTimeOffset SentAt { get; private init; }

    public DateTimeOffset? TastedAt { get; private set; }

    public static SentBeer Send(MemberId sender, MemberId recipient, BeerId beer, SentWord word, DateTimeOffset at) => new()
    {
        SenderId = sender,
        RecipientId = recipient,
        BeerId = beer,
        Word = word,
        SentAt = at,
    };

    public void Taste(DateTimeOffset at) => TastedAt ??= at;

    public SentBeer MoveTo(BeerId beer) => new()
    {
        SenderId = SenderId,
        RecipientId = RecipientId,
        BeerId = beer,
        Word = Word,
        SentAt = SentAt,
        TastedAt = TastedAt,
    };
}
