using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberNames
{
    private static readonly string MembersNamedLike =
        $"SELECT * FROM members WHERE username_key = {WithoutAccentsNorCase.Of("{0}")}";

    public static IQueryable<Member> MembersNamed(this DecapsDbContext context, Username username) =>
        context.Members.FromSqlRaw(MembersNamedLike, username.Value).WhereShown();

    public static IQueryable<Member> ShownMembers(this DecapsDbContext context) => context.Members.WhereShown();

    public static IQueryable<Member> MembersNamedFor(this DecapsDbContext context, MemberId reader, Username username) =>
        context.MembersNamed(username).WhereShownTo(reader, context);

    public static IQueryable<Member> ShownMembersFor(this DecapsDbContext context, MemberId reader) =>
        context.ShownMembers().WhereShownTo(reader, context);

    public static Task<MemberId?> FindShownAsync(
        this DecapsDbContext context,
        MemberId reader,
        Username username,
        CancellationToken cancellationToken) =>
        context.MembersNamedFor(reader, username)
            .Select(member => (MemberId?)member.Id)
            .SingleOrDefaultAsync(cancellationToken);

    public static IQueryable<Member> FollowedBy(this DecapsDbContext context, MemberId follower) =>
        context.ShownMembersFor(follower).Where(member =>
            context.Follows.Any(follow => follow.FollowerId == follower && follow.FollowedId == member.Id));

    public static IQueryable<Member> WhereShownTo(
        this IQueryable<Member> members,
        MemberId reader,
        DecapsDbContext context) =>
        members.WhereShown().Where(member => !context.Blocks.Any(block =>
            (block.BlockerId == reader && block.BlockedId == member.Id)
            || (block.BlockerId == member.Id && block.BlockedId == reader)));

    public static IQueryable<Block> BlocksBetween(this DecapsDbContext context, MemberId one, MemberId other) =>
        context.Blocks.Where(block =>
            (block.BlockerId == one && block.BlockedId == other)
            || (block.BlockerId == other && block.BlockedId == one));

    private static IQueryable<Member> WhereShown(this IQueryable<Member> members) =>
        members.Where(member => member.SuspendedAt == null);
}
