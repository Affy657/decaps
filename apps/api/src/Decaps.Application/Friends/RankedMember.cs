using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record RankedMember(int Place, int Rank, MemberId Member);
