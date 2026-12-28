using Decaps.Application.Friends;

namespace Decaps.Api.Friends;

public sealed record CheersResponse(bool Yours, IReadOnlyList<string> Others)
{
    public static CheersResponse From(Cheers cheers) =>
        new(cheers.IsYours, [.. cheers.Others.Select(member => member.Value)]);
}
