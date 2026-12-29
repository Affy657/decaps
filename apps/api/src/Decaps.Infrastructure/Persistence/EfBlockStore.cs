using Decaps.Application.Friends;
using Decaps.Domain.Members;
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

        if (!Block.TryStart(blocker, member, time.GetUtcNow(), out var block))
        {
            return BlockResult.Yourself;
        }

        context.Blocks.Add(block);
        await context.TrySaveChangesAsync(cancellationToken);
        await context.Follows
            .Where(follow => (follow.FollowerId == blocker && follow.FollowedId == member)
                || (follow.FollowerId == member && follow.FollowedId == blocker))
            .ExecuteDeleteAsync(cancellationToken);
        return BlockResult.Blocked;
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

    private Task<MemberId?> FindAsync(MemberId blocker, Username blocked, CancellationToken cancellationToken) =>
        context.MembersNamed(blocked)
            .Where(member => !context.Blocks.Any(block => block.BlockerId == member.Id && block.BlockedId == blocker))
            .Select(member => (MemberId?)member.Id)
            .SingleOrDefaultAsync(cancellationToken);
}
