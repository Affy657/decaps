using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record SentBy(
    ShownMember Member,
    SentWord Word,
    Rating? Rating);
