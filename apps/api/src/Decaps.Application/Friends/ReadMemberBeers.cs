using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class ReadMemberBeers(IFollowStore follows, ICollectionStore collections, IBeerCatalog catalog)
{
    public async Task<IReadOnlyList<MemberBeer>?> ExecuteAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken)
    {
        if (await follows.FindAsync(reader, username, cancellationToken) is not { } member)
        {
            return null;
        }

        var collection = await collections.ReadAsync(member, cancellationToken);
        var hidden = await catalog.ReadHiddenFromAsync(reader, cancellationToken);
        return
        [
            .. collection.Beers.Select(owned => new MemberBeer(
                SeenBeer.Of(owned.Beer, hidden.Contains(owned.Beer.Id)),
                owned.AddedAt,
                owned.Rating,
                owned.Formats)),
        ];
    }
}
