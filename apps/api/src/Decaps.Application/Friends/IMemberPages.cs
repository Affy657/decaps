using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface IMemberPages
{
    Task<MemberProfile?> ReadProfileAsync(MemberId reader, Username username, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberExtra>?> ReadExtrasAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken);

    Task<PublicProfile?> ReadPublicProfileAsync(Username username, CancellationToken cancellationToken);
}
