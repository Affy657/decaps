using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfFollowStore(DecapsDbContext context) : IFollowStore
{
    private const int SearchLimit = 20;

    private static readonly string MembersStartingWith =
        $"SELECT * FROM members WHERE starts_with(username_key, {WithoutAccentsNorCase.Of("{0}")})";

    public Task<MemberId?> FindAsync(MemberId reader, Username username, CancellationToken cancellationToken) =>
        context.FindShownAsync(reader, username, cancellationToken);

    public Task<bool> TryAddAsync(Follow follow, CancellationToken cancellationToken) =>
        context.WithBothLockedAsync(
            follow.FollowerId,
            follow.FollowedId,
            async cancelled =>
            {
                if (await context.BlocksBetween(follow.FollowerId, follow.FollowedId).AnyAsync(cancelled))
                {
                    return false;
                }

                context.Follows.Add(follow);
                return await context.TrySaveChangesAsync(cancelled);
            },
            cancellationToken);

    public Task RemoveAsync(MemberId follower, MemberId followed, CancellationToken cancellationToken) =>
        context.Follows
            .Where(follow => follow.FollowerId == follower && follow.FollowedId == followed)
            .ExecuteDeleteAsync(cancellationToken);

    public async Task<IReadOnlyList<MemberSummary>> SearchAsync(
        MemberId reader,
        Username beginning,
        CancellationToken cancellationToken)
    {
        var members = context.Members
            .FromSqlRaw(MembersStartingWith, beginning.Value)
            .WhereShownTo(reader, context)
            .Where(member => member.Id != reader)
            .OrderBy(member => EF.Property<string>(member, MemberConfiguration.UsernameKey))
            .Take(SearchLimit);
        return await context.SummarizeAsync(members, reader, cancellationToken);
    }

    public async Task<IReadOnlyList<MemberSummary>> ReadFollowingAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var followed = context.FollowedBy(member)
            .OrderByDescending(candidate => context.OwnedBeers().Count(collected => collected.MemberId == candidate.Id))
            .ThenBy(candidate => EF.Property<string>(candidate, MemberConfiguration.UsernameKey));
        return await context.SummarizeAsync(followed, member, cancellationToken);
    }

    public async Task<IReadOnlyList<MemberSummary>> ReadFollowersAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var followers = context.Follows
            .Where(follow => follow.FollowedId == member)
            .OrderByDescending(follow => follow.Since)
            .Join(context.ShownMembersFor(member), follow => follow.FollowerId, candidate => candidate.Id, (_, candidate) => candidate);
        return await context.SummarizeAsync(followers, member, cancellationToken);
    }
}
