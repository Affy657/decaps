using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfAdditionStore(DecapsDbContext context, TimeProvider time) : IAdditionStore
{
    public Task<bool> IsBlockedAsync(MemberId member, CancellationToken cancellationToken) =>
        context.IsBlockedAsync(member, time.GetUtcNow(), cancellationToken);

    public Task<bool> HasAddedCodeAsync(MemberId member, CancellationToken cancellationToken) =>
        context.Additions.AnyAsync(addition => addition.MemberId == member && !addition.IsPhoto, cancellationToken);

    public Task<int> CountSinceAsync(MemberId member, DateTimeOffset since, CancellationToken cancellationToken) =>
        context.Additions.CountAsync(
            addition => addition.MemberId == member && addition.AddedAt > since,
            cancellationToken);

    public Task<AdditionOutcome> AddUnlessTooManyAsync(
        Addition addition,
        BeerCode? code,
        Beer? newBeer,
        AdditionLimit limit,
        CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                context.ChangeTracker.Clear();
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                await context.LockAsync(limit.Member, cancelled);
                if (await context.Additions.AnyAsync(saved => saved.Id == addition.Id, cancelled))
                {
                    return AdditionOutcome.Added;
                }

                if (await CountSinceAsync(limit.Member, limit.Since, cancelled) >= limit.Count)
                {
                    return AdditionOutcome.TooMany;
                }

                if (newBeer is not null)
                {
                    context.Add(newBeer);
                }

                if (code is not null)
                {
                    context.Add(code);
                }

                context.Add(addition);
                if (!await context.TrySaveChangesAsync(cancelled))
                {
                    return AdditionOutcome.CodeTaken;
                }

                await transaction.CommitAsync(cancelled);
                return AdditionOutcome.Added;
            },
            cancellationToken);

    public Task<PhotoName?> FindPhotoAsync(MemberId member, BeerId beer, BeerFormat format, CancellationToken cancellationToken) =>
        context.SentPhotos()
            .Where(sent => sent.Addition.MemberId == member && sent.Addition.BeerId == beer && sent.Format == format)
            .OrderByDescending(sent => sent.Addition.AddedAt)
            .Select(sent => sent.Addition.Photo)
            .FirstOrDefaultAsync(cancellationToken);
}
