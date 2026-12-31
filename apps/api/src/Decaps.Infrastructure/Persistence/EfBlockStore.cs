using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfBlockStore(DecapsDbContext context, TimeProvider time) : IBlockStore
{
    public async Task<BlockResult> BlockAsync(MemberId blocker, Username blocked, CancellationToken cancellationToken)
    {
        if (await FindAsync(blocker, blocked, cancellationToken) is not { } member)
        {
            return BlockResult.UnknownMember;
        }

        return Block.TryStart(blocker, member, time.GetUtcNow(), out var block)
            ? await context.WithBothLockedAsync(blocker, member, cancelled => AddAsync(block, cancelled), cancellationToken)
            : BlockResult.Yourself;
    }

    public async Task<bool> UnblockAsync(MemberId blocker, Username blocked, CancellationToken cancellationToken)
    {
        if (await FindAsync(blocker, blocked, cancellationToken) is not { } member)
        {
            return false;
        }

        await context.Blocks
            .Where(block => block.BlockerId == blocker && block.BlockedId == member)
            .ExecuteDeleteAsync(cancellationToken);
        return true;
    }

    public async Task<IReadOnlyList<MemberSummary>> ReadBlockedAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var blocked = context.ShownMembers()
            .Where(candidate => context.Blocks.Any(block =>
                block.BlockerId == member && block.BlockedId == candidate.Id))
            .OrderBy(candidate => EF.Property<string>(candidate, MemberConfiguration.UsernameKey));
        return await context.SummarizeAsync(blocked, member, cancellationToken);
    }

    private async Task<BlockResult> AddAsync(Block block, CancellationToken cancellationToken)
    {
        if (await context.BlocksBetween(block.BlockerId, block.BlockedId).SingleOrDefaultAsync(cancellationToken) is { } known)
        {
            return known.BlockerId == block.BlockerId ? BlockResult.Blocked : BlockResult.UnknownMember;
        }

        context.Blocks.Add(block);
        await context.SaveChangesAsync(cancellationToken);
        await context.Follows
            .Where(follow => (follow.FollowerId == block.BlockerId && follow.FollowedId == block.BlockedId)
                || (follow.FollowerId == block.BlockedId && follow.FollowedId == block.BlockerId))
            .ExecuteDeleteAsync(cancellationToken);
        return BlockResult.Blocked;
    }

    private Task<MemberId?> FindAsync(MemberId blocker, Username blocked, CancellationToken cancellationToken) =>
        context.MembersNamed(blocked)
            .Where(member => !context.Blocks.Any(block => block.BlockerId == member.Id && block.BlockedId == blocker))
            .Select(member => (MemberId?)member.Id)
            .SingleOrDefaultAsync(cancellationToken);
}
