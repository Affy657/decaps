using Decaps.Domain.Collections;

namespace Decaps.Api.Friends;

public sealed record SendingBody(IReadOnlyList<string> Recipients, SentWord Word);
