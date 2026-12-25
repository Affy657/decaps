using Decaps.Application.Reviews;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfFeedback(DecapsDbContext context, TimeProvider time) : IFeedbackStore, IFeedbackReview
{
    public Task<bool> AddUnlessTooManyAsync(
        Feedback feedback,
        FeedbackLimit limit,
        CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                context.ChangeTracker.Clear();
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                await context.LockAsync(feedback.MemberId, cancelled);
                var sent = context.Feedback.Where(other => other.MemberId == feedback.MemberId);
                if (await sent.AnyAsync(
                    other => other.HandledAt == null && other.Kind == feedback.Kind && other.Text == feedback.Text,
                    cancelled))
                {
                    return true;
                }

                if (await sent.CountAsync(other => other.SentAt > limit.Since, cancelled) >= limit.Count)
                {
                    return false;
                }

                context.Add(feedback);
                await context.SaveChangesAsync(cancelled);
                await transaction.CommitAsync(cancelled);
                return true;
            },
            cancellationToken);

    public async Task<IReadOnlyList<FeedbackToCheck>> ReadFeedbackAsync(int limit, CancellationToken cancellationToken) =>
        await context.Feedback
            .Where(feedback => feedback.HandledAt == null)
            .Join(
                context.Members,
                feedback => feedback.MemberId,
                member => member.Id,
                (feedback, member) => new { Feedback = feedback, Member = member })
            .OrderBy(sent => sent.Feedback.SentAt)
            .Take(limit)
            .Select(sent => new FeedbackToCheck(sent.Feedback, sent.Member))
            .AsNoTracking()
            .ToListAsync(cancellationToken);

    public async Task<bool> HandleAsync(FeedbackId feedback, CancellationToken cancellationToken)
    {
        var handled = await context.Feedback.SingleOrDefaultAsync(sent => sent.Id == feedback, cancellationToken);
        handled?.Handle(time.GetUtcNow());
        return handled is not null && await context.TrySaveChangesAsync(cancellationToken);
    }
}
