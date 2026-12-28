using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record SentBy(
    Username Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    PhotoName? Photo,
    SentWord Word,
    Rating? Rating);
