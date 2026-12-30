using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record ScoredMember(MemberId Member, Scores Scores);
