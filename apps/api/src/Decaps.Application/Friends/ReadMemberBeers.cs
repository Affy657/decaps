using Decaps.Application.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class ReadMemberBeers(IFriendStore friends, ICollectionStore collections)
{
    public async Task<OwnedBeers?> ExecuteAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken) =>
        await friends.FindAsync(reader, username, cancellationToken) is { } member
            ? await collections.ReadAsync(member, cancellationToken)
            : null;
}
