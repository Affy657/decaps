using Decaps.Application.Members;
using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record Pile(
    ShownMember Member,
    bool IsYou,
    IReadOnlyList<ColorCount> Colors,
    Scores Scores);
