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

    public static IQueryable<Member> WhereShown(this IQueryable<Member> members) =>
        members.Where(member => member.SuspendedAt == null);
}
